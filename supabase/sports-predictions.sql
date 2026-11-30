-- YES PRONOSTICS AI: schema for automatic fixture analysis and verified outcomes.
-- Run this complete script in Supabase Dashboard > SQL Editor.
create table if not exists public.sports_predictions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  sport text not null check (sport in ('football','basketball','tennis')),
  fixture_id text,
  fixture_slug text,
  fixture_start timestamptz,
  competition text,
  home_team text not null,
  away_team text not null,
  market text not null,
  selection text not null,
  odds numeric(10,3),
  estimated_probability numeric(5,2),
  implied_probability numeric(5,2),
  edge numeric(6,2),
  expected_value numeric(7,2),
  stats text,
  confidence text,
  analysis text not null,
  outcome_status text not null default 'pending' check (outcome_status in ('pending','won','lost','void')),
  actual_result text,
  settled_at timestamptz,
  created_at timestamptz not null default now()
);

-- Upgrade the earlier manual-analysis table without deleting its existing records.
alter table public.sports_predictions add column if not exists fixture_id text;
alter table public.sports_predictions add column if not exists fixture_slug text;
alter table public.sports_predictions add column if not exists fixture_start timestamptz;
alter table public.sports_predictions add column if not exists confidence text;
alter table public.sports_predictions add column if not exists outcome_status text not null default 'pending';
alter table public.sports_predictions add column if not exists actual_result text;
alter table public.sports_predictions add column if not exists settled_at timestamptz;
alter table public.sports_predictions alter column odds drop not null;
alter table public.sports_predictions alter column estimated_probability drop not null;
alter table public.sports_predictions alter column stats drop not null;
alter table public.sports_predictions alter column analysis drop not null;
alter table public.sports_predictions alter column analysis set default '';

alter table public.sports_predictions drop constraint if exists sports_predictions_outcome_status_check;
alter table public.sports_predictions add constraint sports_predictions_outcome_status_check
  check (outcome_status in ('pending','won','lost','void'));

alter table public.sports_predictions enable row level security;
revoke all on table public.sports_predictions from anon, authenticated;
grant select, insert, update, delete on table public.sports_predictions to authenticated;

drop policy if exists "Users can read own sports predictions" on public.sports_predictions;
create policy "Users can read own sports predictions" on public.sports_predictions for select to authenticated using ((select auth.uid()) = user_id);
drop policy if exists "Users can insert own sports predictions" on public.sports_predictions;
create policy "Users can insert own sports predictions" on public.sports_predictions for insert to authenticated with check ((select auth.uid()) = user_id);
drop policy if exists "Users can update own sports predictions" on public.sports_predictions;
create policy "Users can update own sports predictions" on public.sports_predictions for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
drop policy if exists "Users can delete own sports predictions" on public.sports_predictions;
create policy "Users can delete own sports predictions" on public.sports_predictions for delete to authenticated using ((select auth.uid()) = user_id);

create index if not exists sports_predictions_user_created_idx on public.sports_predictions (user_id, created_at desc);
create index if not exists sports_predictions_fixture_idx on public.sports_predictions (sport, fixture_id);
create index if not exists sports_predictions_outcome_idx on public.sports_predictions (user_id, outcome_status, fixture_start);
