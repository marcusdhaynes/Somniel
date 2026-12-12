-- Somniel Identity account merge. Called only by the somniel-merge-accounts
-- Edge Function (service_role) after it verifies both accounts' sessions.
-- Moves the duplicate account's sign-in identities and app data into the
-- keeper account, then deletes the duplicate. Keeper data wins conflicts.
create or replace function public.somniel_merge_accounts(keeper_id uuid, duplicate_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public, auth, pg_temp
as $$
declare
  summary jsonb := '{}'::jsonb;
  moved jsonb := '{}'::jsonb;
  dropped jsonb := '{}'::jsonb;
  errors jsonb := '{}'::jsonb;
  r record;
  n integer;
  keeper_email text;
  duplicate_email text;
begin
  if keeper_id is null or duplicate_id is null or keeper_id = duplicate_id then
    raise exception 'invalid_merge' using errcode = '22023';
  end if;
  if not exists (select 1 from auth.users where id = keeper_id) then
    raise exception 'keeper_not_found' using errcode = 'P0002';
  end if;
  if not exists (select 1 from auth.users where id = duplicate_id) then
    raise exception 'duplicate_not_found' using errcode = 'P0002';
  end if;

  -- Sign-in identities: drop duplicate identities for providers the keeper
  -- already has, move the rest.
  delete from auth.identities d
   where d.user_id = duplicate_id
     and exists (select 1 from auth.identities k
                  where k.user_id = keeper_id and k.provider = d.provider);
  get diagnostics n = row_count;
  summary := summary || jsonb_build_object('identities_dropped', n);

  update auth.identities
     set user_id = keeper_id, updated_at = now()
   where user_id = duplicate_id;
  get diagnostics n = row_count;
  summary := summary || jsonb_build_object('identities_moved', n);

  -- Email: if the keeper has none and the duplicate does, adopt it so email
  -- sign-in keeps working.
  select email into keeper_email from auth.users where id = keeper_id;
  select email into duplicate_email from auth.users where id = duplicate_id;
  if (keeper_email is null or keeper_email = '')
     and duplicate_email is not null and duplicate_email <> ''
     and not exists (select 1 from auth.users
                      where email = duplicate_email and id <> duplicate_id) then
    update auth.users
       set email = duplicate_email,
           email_confirmed_at = coalesce(email_confirmed_at,
             (select email_confirmed_at from auth.users where id = duplicate_id))
     where id = keeper_id;
    summary := summary || jsonb_build_object('email_adopted', true);
  end if;

  -- Storage objects owned by the duplicate.
  begin
    update storage.objects set owner = keeper_id where owner = duplicate_id;
    get diagnostics n = row_count;
    if n > 0 then moved := moved || jsonb_build_object('storage.objects', n); end if;
  exception when others then
    errors := errors || jsonb_build_object('storage.objects', sqlerrm);
  end;

  -- App data: reassign user_id / owner_id uuid columns on base tables
  -- outside system schemas. Keeper rows win unique conflicts.
  for r in
    select c.table_schema, c.table_name, c.column_name
      from information_schema.columns c
      join information_schema.tables t
        on t.table_schema = c.table_schema
       and t.table_name = c.table_name
       and t.table_type = 'BASE TABLE'
     where c.column_name in ('user_id', 'owner_id')
       and c.data_type = 'uuid'
       and c.table_schema not in ('auth','storage','realtime','vault','extensions',
           'pg_catalog','information_schema','net','graphql','graphql_public',
           'supabase_functions','supabase_migrations','pgbouncer','cron')
  loop
    begin
      execute format('update %I.%I set %I = $1 where %I = $2',
                     r.table_schema, r.table_name, r.column_name, r.column_name)
        using keeper_id, duplicate_id;
      get diagnostics n = row_count;
      if n > 0 then
        moved := moved || jsonb_build_object(r.table_schema || '.' || r.table_name, n);
      end if;
    exception when unique_violation then
      begin
        execute format('delete from %I.%I where %I = $1',
                       r.table_schema, r.table_name, r.column_name)
          using duplicate_id;
        get diagnostics n = row_count;
        if n > 0 then
          dropped := dropped || jsonb_build_object(r.table_schema || '.' || r.table_name, n);
        end if;
      exception when others then
        errors := errors || jsonb_build_object(r.table_schema || '.' || r.table_name, sqlerrm);
      end;
    when others then
      errors := errors || jsonb_build_object(r.table_schema || '.' || r.table_name, sqlerrm);
    end;
  end loop;
  summary := summary || jsonb_build_object(
    'rows_moved', moved, 'rows_dropped_conflict', dropped, 'errors', errors);

  -- Refresh provider metadata on the keeper.
  update auth.users k
     set raw_app_meta_data = coalesce(k.raw_app_meta_data, '{}'::jsonb)
           || jsonb_build_object(
                'providers', (select coalesce(jsonb_agg(distinct p), '[]'::jsonb)
                                from (select jsonb_array_elements_text(
                                               coalesce(k.raw_app_meta_data->'providers', '[]'::jsonb)) as p
                                      union
                                      select provider from auth.identities
                                       where user_id = keeper_id) s),
                'provider', coalesce(k.raw_app_meta_data->>'provider',
                              (select provider from auth.identities
                                where user_id = keeper_id limit 1))),
         updated_at = now()
   where k.id = keeper_id;

  delete from auth.users where id = duplicate_id;
  summary := summary || jsonb_build_object('duplicate_deleted', true);
  return summary;
end;
$$;

revoke all on function public.somniel_merge_accounts(uuid, uuid) from public, anon, authenticated;
grant execute on function public.somniel_merge_accounts(uuid, uuid) to service_role;
