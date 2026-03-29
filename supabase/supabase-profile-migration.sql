-- SONAK profile compatibility migration
-- Run this on an existing project if profiles already exists and the app previously errored.
-- It makes either schema work:
--   A) profiles.id -> auth.users.id
--   B) profiles.user_id -> auth.users.id

alter table public.profiles add column if not exists user_id uuid;
alter table public.profiles add column if not exists username text;
alter table public.profiles add column if not exists display_name text;
alter table public.profiles add column if not exists full_name text;
alter table public.profiles add column if not exists bio text;
alter table public.profiles add column if not exists avatar_url text;
alter table public.profiles add column if not exists created_at timestamptz not null default now();
alter table public.profiles add column if not exists updated_at timestamptz not null default now();

update public.profiles
set user_id = id
where user_id is null
  and id is not null;

update public.profiles
set display_name = coalesce(display_name, full_name)
where display_name is null;

create unique index if not exists profiles_user_id_idx
  on public.profiles (user_id)
  where user_id is not null;

create index if not exists profiles_username_idx
  on public.profiles (username);

create or replace function public.update_updated_at_column()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists update_profiles_updated_at on public.profiles;
create trigger update_profiles_updated_at
before update on public.profiles
for each row execute function public.update_updated_at_column();

alter table public.profiles enable row level security;

drop policy if exists "Users can view their own profile" on public.profiles;
drop policy if exists "Users can insert their own profile" on public.profiles;
drop policy if exists "Users can update their own profile" on public.profiles;
drop policy if exists "Users can delete their own profile" on public.profiles;

create policy "Users can view their own profile"
on public.profiles
for select
using (auth.uid() = coalesce(user_id, id));

create policy "Users can insert their own profile"
on public.profiles
for insert
with check (auth.uid() = coalesce(user_id, id));

create policy "Users can update their own profile"
on public.profiles
for update
using (auth.uid() = coalesce(user_id, id))
with check (auth.uid() = coalesce(user_id, id));

create policy "Users can delete their own profile"
on public.profiles
for delete
using (auth.uid() = coalesce(user_id, id));

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  has_user_id boolean;
begin
  select exists (
    select 1
    from information_schema.columns
    where table_schema = 'public'
      and table_name = 'profiles'
      and column_name = 'user_id'
  ) into has_user_id;

  if has_user_id then
    insert into public.profiles (user_id, display_name, full_name, avatar_url)
    values (
      new.id,
      coalesce(new.raw_user_meta_data->>'name', new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
      coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name', split_part(new.email, '@', 1)),
      coalesce(new.raw_user_meta_data->>'avatar_url', '')
    )
    on conflict (user_id) do update
      set display_name = coalesce(public.profiles.display_name, excluded.display_name),
          full_name = coalesce(public.profiles.full_name, excluded.full_name),
          avatar_url = case
            when public.profiles.avatar_url is null or public.profiles.avatar_url = '' then excluded.avatar_url
            else public.profiles.avatar_url
          end,
          updated_at = now();
  else
    insert into public.profiles (id, display_name, full_name, avatar_url)
    values (
      new.id,
      coalesce(new.raw_user_meta_data->>'name', new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
      coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name', split_part(new.email, '@', 1)),
      coalesce(new.raw_user_meta_data->>'avatar_url', '')
    )
    on conflict (id) do update
      set display_name = coalesce(public.profiles.display_name, excluded.display_name),
          full_name = coalesce(public.profiles.full_name, excluded.full_name),
          avatar_url = case
            when public.profiles.avatar_url is null or public.profiles.avatar_url = '' then excluded.avatar_url
            else public.profiles.avatar_url
          end,
          updated_at = now();
  end if;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();
