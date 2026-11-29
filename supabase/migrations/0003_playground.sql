-- Playground tables. Keep the profile editor and Sherlock tables from 0001/0002
-- available for existing data and their current integrations.
begin;

create type public.playground_role as enum ('founder', 'tester');
create type public.playground_study_status as enum ('draft', 'open', 'closed');

create table public.playground_accounts (
  id uuid primary key references auth.users(id) on delete cascade,
  role public.playground_role not null,
  created_at timestamptz not null default now()
);

create table public.playground_tester_profiles (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null unique references public.playground_accounts(id) on delete cascade,
  display_name text not null default '' check (char_length(display_name) <= 100),
  headline text not null default '' check (char_length(headline) <= 160),
  about text not null default '' check (char_length(about) <= 1800),
  focus_areas text[] not null default '{}' check (cardinality(focus_areas) <= 8),
  platforms text[] not null default '{}' check (cardinality(platforms) <= 8),
  methods text[] not null default '{}' check (cardinality(methods) <= 8),
  listed boolean not null default false,
  search_document tsvector not null default ''::tsvector,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (not listed or (btrim(display_name) <> '' and btrim(headline) <> '' and btrim(about) <> ''))
);

create index playground_testers_directory_idx
  on public.playground_tester_profiles (updated_at desc, id) where listed;
create index playground_testers_search_idx
  on public.playground_tester_profiles using gin (search_document) where listed;

create function public.playground_tester_search_update()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.search_document :=
    pg_catalog.to_tsvector('pg_catalog.simple', new.display_name || ' ' || new.headline || ' ' ||
      pg_catalog.array_to_string(new.focus_areas || new.platforms || new.methods, ' ') || ' ' || new.about);
  return new;
end;
$$;

create trigger playground_tester_search
before insert or update of display_name, headline, about, focus_areas, platforms, methods
on public.playground_tester_profiles
for each row execute function public.playground_tester_search_update();

create trigger playground_tester_touch before update on public.playground_tester_profiles
for each row execute function public.touch_updated_at();

create table public.playground_studies (
  id uuid primary key default gen_random_uuid(),
  founder_id uuid not null references public.playground_accounts(id) on delete cascade,
  title text not null check (char_length(btrim(title)) between 1 and 120),
  task text not null check (char_length(btrim(task)) between 1 and 1800),
  audience text not null check (char_length(btrim(audience)) between 1 and 240),
  status public.playground_study_status not null default 'draft',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index playground_studies_founder_idx on public.playground_studies (founder_id, created_at desc);
create index playground_studies_open_idx on public.playground_studies (updated_at desc, id) where status = 'open';
create trigger playground_studies_touch before update on public.playground_studies
for each row execute function public.touch_updated_at();

alter table public.playground_accounts enable row level security;
alter table public.playground_tester_profiles enable row level security;
alter table public.playground_studies enable row level security;

revoke all on public.playground_accounts, public.playground_tester_profiles, public.playground_studies
from public, anon, authenticated;
grant select on public.playground_accounts, public.playground_tester_profiles, public.playground_studies to authenticated;
grant insert (owner_id, display_name, headline, about, focus_areas, platforms, methods, listed)
  on public.playground_tester_profiles to authenticated;
grant update (display_name, headline, about, focus_areas, platforms, methods, listed)
  on public.playground_tester_profiles to authenticated;
grant insert (founder_id, title, task, audience) on public.playground_studies to authenticated;
grant update (status) on public.playground_studies to authenticated;

create policy playground_account_own on public.playground_accounts
for select to authenticated using (id = (select auth.uid()));

create policy playground_tester_owner_read on public.playground_tester_profiles
for select to authenticated using (owner_id = (select auth.uid()));

create policy playground_tester_directory_read on public.playground_tester_profiles
for select to authenticated using (
  listed and exists (
    select 1 from public.playground_accounts a
    where a.id = (select auth.uid()) and a.role = 'founder'
  )
);

create policy playground_tester_owner_insert on public.playground_tester_profiles
for insert to authenticated with check (
  owner_id = (select auth.uid()) and exists (
    select 1 from public.playground_accounts a where a.id = (select auth.uid()) and a.role = 'tester'
  )
);

create policy playground_tester_owner_update on public.playground_tester_profiles
for update to authenticated using (
  owner_id = (select auth.uid()) and exists (
    select 1 from public.playground_accounts a where a.id = (select auth.uid()) and a.role = 'tester'
  )
) with check (owner_id = (select auth.uid()));

create policy playground_study_founder_read on public.playground_studies
for select to authenticated using (founder_id = (select auth.uid()));

create policy playground_study_open_read on public.playground_studies
for select to authenticated using (
  status = 'open' and exists (
    select 1 from public.playground_accounts a where a.id = (select auth.uid()) and a.role = 'tester'
  )
);

create policy playground_study_founder_insert on public.playground_studies
for insert to authenticated with check (
  founder_id = (select auth.uid()) and exists (
    select 1 from public.playground_accounts a where a.id = (select auth.uid()) and a.role = 'founder'
  )
);

create policy playground_study_founder_update on public.playground_studies
for update to authenticated using (
  founder_id = (select auth.uid()) and exists (
    select 1 from public.playground_accounts a where a.id = (select auth.uid()) and a.role = 'founder'
  )
) with check (founder_id = (select auth.uid()));

-- Existing roles are carried across, and old profiles start as private drafts.
insert into public.playground_accounts (id, role)
select u.id, case when coalesce(p.role::text, u.raw_app_meta_data ->> 'role', u.raw_user_meta_data ->> 'role') = 'recruiter'
  then 'founder'::public.playground_role else 'tester'::public.playground_role end
from auth.users u left join public.profiles p on p.id = u.id;

insert into public.playground_tester_profiles (owner_id, display_name, headline, about, focus_areas)
select a.id, left(coalesce(p.full_name, ''), 100), left(coalesce(p.headline, ''), 160),
  left(coalesce(p.about, ''), 1800), coalesce(p.tags[1:8], '{}')
from public.playground_accounts a left join public.profiles p on a.id = p.id
where a.role = 'tester';

-- Workspace choice is accepted only at account creation. Later updates to Auth
-- user metadata cannot change the role enforced by the Playground RLS policies.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  is_founder boolean := coalesce(
    new.raw_app_meta_data ->> 'playground_role',
    new.raw_app_meta_data ->> 'role',
    new.raw_user_meta_data ->> 'role'
  , '') in ('founder', 'recruiter');
  account_name text := coalesce(new.raw_user_meta_data ->> 'full_name', '');
begin
  insert into public.profiles (id, role, full_name, email)
  values (new.id, case when is_founder then 'recruiter'::public.app_role else 'student'::public.app_role end, account_name, new.email)
  on conflict (id) do nothing;

  insert into public.playground_accounts (id, role)
  values (new.id, case when is_founder then 'founder'::public.playground_role else 'tester'::public.playground_role end)
  on conflict (id) do nothing;

  if not is_founder then
    insert into public.playground_tester_profiles (owner_id, display_name)
    values (new.id, left(account_name, 100))
    on conflict (owner_id) do nothing;
  end if;
  return new;
end;
$$;

commit;
