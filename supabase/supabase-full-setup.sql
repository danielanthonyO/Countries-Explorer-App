drop trigger if exists on_auth_user_created on auth.users;
drop function if exists public.handle_new_user();

drop table if exists public.saved_countries cascade;
drop table if exists public.profiles cascade;

create extension if not exists pgcrypto;

create table public.profiles (
  user_id uuid primary key
    references auth.users(id)
    on delete cascade,
  display_name text,
  username text,
  avatar_url text,
  bio text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "Users can view own profile"
on public.profiles
for select
using (auth.uid() = user_id);

create policy "Users can insert own profile"
on public.profiles
for insert
with check (auth.uid() = user_id);

create policy "Users can update own profile"
on public.profiles
for update
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create policy "Users can delete own profile"
on public.profiles
for delete
using (auth.uid() = user_id);

create table public.saved_countries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  country_name text not null,
  country_data jsonb not null,
  created_at timestamptz not null default now()
);

create index if not exists saved_countries_user_id_idx on public.saved_countries (user_id);
create unique index if not exists saved_countries_user_country_unique on public.saved_countries (user_id, country_name);

alter table public.saved_countries enable row level security;

create policy "Users can view own saved countries"
on public.saved_countries
for select
using (auth.uid() = user_id);

create policy "Users can insert own saved countries"
on public.saved_countries
for insert
with check (auth.uid() = user_id);

create policy "Users can update own saved countries"
on public.saved_countries
for update
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create policy "Users can delete own saved countries"
on public.saved_countries
for delete
using (auth.uid() = user_id);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
as $$
begin
  insert into public.profiles (
    user_id,
    display_name,
    username,
    avatar_url,
    bio
  )
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name'),
    null,
    new.raw_user_meta_data->>'avatar_url',
    null
  )
  on conflict (user_id) do nothing;

  return new;
end;
$$;

create trigger on_auth_user_created
after insert on auth.users
for each row
execute procedure public.handle_new_user();
