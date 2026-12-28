-- Disposable local fixture ONLY; not a production migration.
-- Private schema outside Data API; exact boolean lookup, no public execution.
create schema if not exists sso_authority_fixture;
revoke all on schema sso_authority_fixture from public, anon, authenticated;
create or replace function sso_authority_fixture.session_is_live(
  subject_id uuid, session_id uuid, expected_telegram_id text default null
) returns boolean
language sql stable security definer set search_path = pg_catalog
as $$
 select exists(
   select 1 from auth.sessions s join auth.users u on u.id=s.user_id
   where s.id=session_id and s.user_id=subject_id
     and (s.not_after is null or s.not_after>now())
     and u.deleted_at is null and (u.banned_until is null or u.banned_until<=now())
     and exists(select 1 from auth.refresh_tokens rt where rt.session_id=s.id and rt.revoked=false)
 ) and (
   expected_telegram_id is null or (
      expected_telegram_id ~ '^[0-9]{1,24}$'
      and (select count(*) from auth.identities i
           where i.user_id=subject_id and i.provider in ('telegram','custom:telegram'))=1
      and exists(select 1 from auth.identities i
          where i.user_id=subject_id and i.provider in ('telegram','custom:telegram')
          and i.identity_data->>'id'=expected_telegram_id
          and (i.provider='telegram' or
               (i.identity_data->>'sub' is not null and i.provider_id=i.identity_data->>'sub')))
    )
 );
$$;
revoke all on function sso_authority_fixture.session_is_live(uuid,uuid,text) from public, anon, authenticated;
-- A generated local test-only role is granted USAGE/EXECUTE by the fixture.
