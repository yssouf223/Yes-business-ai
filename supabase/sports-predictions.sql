-- YES PRONOSTICS AI: private sports prediction history
create table if not exists public.sports_predictions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  sport text not null check (sport in ('football','basketball','tennis')),
  competition text,
  home_team text not null,
  away_team text not null,
  market text not null,
  selection text not null,
  odds numeric(10,3) not null check (odds > 1),
  estimated_probability numeric(5,2) not null check (estimated_probability > 0 and estimated_probability < 100),
  implied_probability numeric(5,2),
  edge numeric(6,2),
  expected_value numeric(7,2),
  stats text not null,
  analysis text not null,
  created_at timestamptz not null default now()
);
alter table public.sports_predictions enable row level security;
revoke all on table public.sports_predictions from anon, authenticated;
grant select, insert, delete on table public.sports_predictions to authenticated;
drop policy if exists "Users can read own sports predictions" on public.sports_predictions;
create policy "Users can read own sports predictions" on public.sports_predictions for select to authenticated using ((select auth.uid()) = user_id);
drop policy if exists "Users can insert own sports predictions" on public.sports_predictions;
create policy "Users can insert own sports predictions" on public.sports_predictions for insert to authenticated with check ((select auth.uid()) = user_id);
drop policy if exists "Users can delete own sports predictions" on public.sports_predictions;
create policy "Users can delete own sports predictions" on public.sports_predictions for delete to authenticated using ((select auth.uid()) = user_id);
create index if not exists sports_predictions_user_created_idx on public.sports_predictions (user_id, created_at desc);
