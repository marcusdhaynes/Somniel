create table public.sso_private_fixture(user_id uuid primary key, label text not null);
alter table public.sso_private_fixture enable row level security;
grant select on public.sso_private_fixture to authenticated;
grant all on public.sso_private_fixture to service_role;
create policy "ordinary identities only" on public.sso_private_fixture for select to authenticated
using (auth.uid() = user_id and auth.jwt()->>'client_id' is null);
