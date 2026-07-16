-- ═══════════════════════════════════════════════════════════════════
-- NovaKin Supabase Migration
-- ═══════════════════════════════════════════════════════════════════
-- Copy this entire file, paste it into the Supabase SQL Editor
-- (https://supabase.com → your project → SQL Editor → New Query)
-- Then click "Run".
--
-- This creates two tables (users, agreements) with permissive RLS
-- policies so the anon key can read/write. For production you should
-- tighten these policies.
-- ═══════════════════════════════════════════════════════════════════

-- ─── USERS TABLE ────────────────────────────────────────────────────
create table if not exists public.users (
  id             text primary key,
  role           text not null,
  category       text,
  name           text not null,
  email          text not null unique,
  password       text not null,
  age            int,
  location       text,
  address        text,
  blood_group    text,
  height         numeric,
  weight         numeric,
  bmi            numeric,
  availability   text,
  phone          text,
  occupation     text,
  bio            text,
  created_at     timestamptz not null default now(),
  checklist      jsonb,
  photo          text,
  photo2         text,
  date_of_form   text,
  chosen_id      text,
  chosen_at      timestamptz
);

create index if not exists users_role_idx        on public.users (role);
create index if not exists users_category_idx    on public.users (category);
create index if not exists users_chosen_id_idx   on public.users (chosen_id);

-- ─── AGREEMENTS TABLE ───────────────────────────────────────────────
create table if not exists public.agreements (
  id                              text primary key,
  status                          text not null default 'draft',
  created_at                      timestamptz not null default now(),
  effective_date                  text,
  intended_parent_name            text,
  intended_parent_name2           text,
  intended_parent_id              text,
  surrogate_name                  text,
  surrogate_id                    text,
  clinic_name                     text,
  clinic_location                 text,
  delivery_fee                    numeric,
  monthly_stipend                 numeric,
  post_delivery_months            int,
  cesarian_bonus                  numeric,
  multiple_births_bonus           numeric,
  notes                           text,
  intended_parent_signature       text,
  intended_parent_signature_date  text,
  witness1_name                   text,
  witness1_signature              text,
  witness1_date                   text,
  surrogate_signature             text,
  surrogate_signature_date        text,
  witness2_name                   text,
  witness2_signature              text,
  witness2_date                   text,
  pregnancy_start_date            text,
  expected_delivery_date          text,
  actual_delivery_date            text,
  babies_delivered                int,
  cesarian                        boolean,
  payments                        jsonb
);

-- ─── ROW-LEVEL SECURITY ─────────────────────────────────────────────
alter table public.users      enable row level security;
alter table public.agreements enable row level security;

-- Drop existing policies (safe to re-run this script)
drop policy if exists "users_read"    on public.users;
drop policy if exists "users_write"   on public.users;
drop policy if exists "users_update"  on public.users;
drop policy if exists "users_delete"  on public.users;

drop policy if exists "agreements_read"    on public.agreements;
drop policy if exists "agreements_write"   on public.agreements;
drop policy if exists "agreements_update"  on public.agreements;
drop policy if exists "agreements_delete"  on public.agreements;

-- Permissive policies (demo mode — anyone with the anon key can CRUD)
create policy "users_read"    on public.users      for select using (true);
create policy "users_write"   on public.users      for insert with check (true);
create policy "users_update"  on public.users      for update using (true) with check (true);
create policy "users_delete"  on public.users      for delete using (true);

create policy "agreements_read"    on public.agreements for select using (true);
create policy "agreements_write"   on public.agreements for insert with check (true);
create policy "agreements_update"  on public.agreements for update using (true) with check (true);
create policy "agreements_delete"  on public.agreements for delete using (true);

-- ─── REALTIME ───────────────────────────────────────────────────────
-- Enable realtime broadcasts on both tables so the app updates live.
alter publication supabase_realtime add table public.users;
alter publication supabase_realtime add table public.agreements;
