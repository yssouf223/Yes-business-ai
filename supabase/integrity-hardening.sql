-- YES BUSINESS AI — verrouillage de l'intégrité des pronostics
-- À exécuter dans Supabase SQL Editor après sauvegarde de la base.
-- Les anciens statuts gagnant/perdant restent conservés mais sont marqués non vérifiés.

alter table public.sports_predictions
  add column if not exists outcome_verified boolean not null default false;

-- Les résultats déjà présents proviennent potentiellement du navigateur :
-- ils ne sont donc pas considérés comme vérifiés par un service de confiance.
update public.sports_predictions
set outcome_verified = false
where outcome_verified is distinct from false;

-- Les utilisateurs peuvent consulter et enregistrer leurs pronostics,
-- mais ne peuvent plus modifier/supprimer les lignes ni définir un résultat.
revoke all on table public.sports_predictions from anon, authenticated;
grant select on table public.sports_predictions to authenticated;

grant insert (
  user_id,
  sport,
  fixture_id,
  fixture_slug,
  fixture_start,
  competition,
  home_team,
  away_team,
  market,
  selection,
  odds,
  estimated_probability,
  implied_probability,
  edge,
  expected_value,
  stats,
  confidence,
  analysis
) on public.sports_predictions to authenticated;

drop policy if exists "Users can update own sports predictions" on public.sports_predictions;
drop policy if exists "Users can delete own sports predictions" on public.sports_predictions;

-- Recréer les politiques minimales : lecture privée et insertion propriétaire.
drop policy if exists "Users can read own sports predictions" on public.sports_predictions;
create policy "Users can read own sports predictions"
  on public.sports_predictions for select to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Users can insert own sports predictions" on public.sports_predictions;
create policy "Users can insert own sports predictions"
  on public.sports_predictions for insert to authenticated
  with check ((select auth.uid()) = user_id);

-- outcome_status, actual_result, settled_at et outcome_verified ne sont
-- volontairement pas dans la liste des colonnes insérables par le client.
-- Seul un processus serveur de confiance (service_role) pourra les renseigner.
