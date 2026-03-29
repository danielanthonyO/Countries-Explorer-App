alter table if exists public.profiles add column if not exists user_id uuid;
alter table if exists public.profiles add column if not exists username text;
alter table if exists public.profiles add column if not exists display_name text;
alter table if exists public.profiles add column if not exists full_name text;
alter table if exists public.profiles add column if not exists avatar_url text;
alter table if exists public.profiles add column if not exists bio text;
alter table if exists public.profiles add column if not exists created_at timestamptz default now();
alter table if exists public.profiles add column if not exists updated_at timestamptz default now();

update public.profiles
set user_id = id
where user_id is null and id is not null;

alter table if exists public.profiles
  add constraint profiles_user_id_fkey
  foreign key (user_id) references auth.users(id) on delete cascade
  not valid;

create unique index if not exists profiles_user_id_idx on public.profiles(user_id);
create unique index if not exists profiles_username_idx on public.profiles(username);

alter table if exists public.profiles enable row level security;

drop policy if exists "Users can view their own profile" on public.profiles;
drop policy if exists "Users can insert their own profile" on public.profiles;
drop policy if exists "Users can update their own profile" on public.profiles;
drop policy if exists "Users can delete their own profile" on public.profiles;
drop policy if exists "own profile" on public.profiles;

create policy "Users can view their own profile"
on public.profiles
for select
using (auth.uid() = user_id or auth.uid() = id);

create policy "Users can insert their own profile"
on public.profiles
for insert
with check (auth.uid() = user_id or auth.uid() = id);

create policy "Users can update their own profile"
on public.profiles
for update
using (auth.uid() = user_id or auth.uid() = id)
with check (auth.uid() = user_id or auth.uid() = id);

create policy "Users can delete their own profile"
on public.profiles
for delete
using (auth.uid() = user_id or auth.uid() = id);
