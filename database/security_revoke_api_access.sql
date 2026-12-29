revoke all on table public.users, public.opportunities from anon, authenticated;

alter default privileges for role postgres in schema public
  revoke all on tables from anon, authenticated;