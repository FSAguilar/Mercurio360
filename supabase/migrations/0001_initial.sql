create extension if not exists postgis with schema extensions;

create type public.validation_status as enum ('pending', 'validated', 'rejected');

create table public.organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  created_at timestamptz not null default now()
);

create table public.studies (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  authors text not null,
  organization_id uuid references public.organizations(id),
  institution_name text not null,
  locality text not null,
  basin text not null,
  start_year integer not null check (start_year between 1800 and 2200),
  end_year integer not null check (end_year between start_year and 2200),
  matrix text not null,
  species text,
  result_text text not null,
  unit text not null,
  methodology text not null,
  source_url text not null,
  location extensions.geography(point, 4326),
  status public.validation_status not null default 'pending',
  submitted_by uuid references auth.users(id),
  reviewed_by uuid references auth.users(id),
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index studies_location_idx on public.studies using gist(location);
create index studies_status_idx on public.studies(status);
create index studies_filters_idx on public.studies(basin, matrix, start_year);

alter table public.organizations enable row level security;
alter table public.studies enable row level security;

create policy "validated studies are public"
on public.studies for select
using (status = 'validated' or submitted_by = auth.uid());

create policy "authenticated users can submit"
on public.studies for insert to authenticated
with check (status = 'pending' and submitted_by = auth.uid());

comment on table public.studies is 'Scientific records require human validation before public display.';
