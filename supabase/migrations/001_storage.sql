create table if not exists public.settings (id text primary key, value text not null);
create table if not exists public.sessions (token text primary key, expires bigint not null);
create table if not exists public.attempts (ip text primary key, count integer not null, until bigint not null);
alter table public.settings enable row level security;
alter table public.sessions enable row level security;
alter table public.attempts enable row level security;
revoke all on public.settings, public.sessions, public.attempts from anon, authenticated;
grant all on public.settings, public.sessions, public.attempts to service_role;
