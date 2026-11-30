# YES PRONOSTICS AI

Plateforme mobile-first d'analyse automatique de matchs programmés : football, basketball et tennis.

## Parcours
1. Le visiteur choisit un sport.
2. L'application affiche les rencontres à venir récupérées depuis SportScore.
3. Le visiteur sélectionne une rencontre.
4. Cloudflare Workers AI analyse le match et les historiques d'équipe/joueur accessibles via SportScore, puis choisit automatiquement un marché et une sélection.
5. Un utilisateur connecté peut enregistrer le pronostic dans son espace privé.
6. Les pronostics restent « En attente » jusqu'à la récupération d'un score final vérifié. Les marchés dont le résultat ne peut pas être déterminé automatiquement restent en attente.

## Architecture
- Interface : GitHub Pages (`index.html`).
- Authentification et historique privé : Supabase Auth + PostgreSQL + RLS.
- API d'analyse : Cloudflare Worker (`worker/index.js`).
- Modèle : Cloudflare Workers AI (`@cf/zai-org/glm-4.7-flash`).
- Calendriers et résultats : SportScore Public API.

## Déploiement
- Le Worker est défini dans `wrangler.toml`, avec le binding Workers AI `AI`.
- Les variables Supabase existantes restent configurées dans Wrangler.
- GitHub Pages sert l'interface depuis la branche `main`.

## Configuration Supabase obligatoire
Après mise à jour, ouvrir Supabase Dashboard > SQL Editor et exécuter **le fichier complet** `supabase/sports-predictions.sql`. Le script met à niveau la table d'historique existante sans supprimer les anciennes analyses. Sans cette migration, l'enregistrement des nouveaux pronostics échouera.

## Données et limites
- SportScore fournit les calendriers et résultats ; un lien visible « Powered by SportScore » est affiché conformément à ses conditions d'utilisation.
- Les logos sont affichés lorsqu'ils sont présents dans la réponse API ; sinon, l'interface utilise les initiales des participants.
- L'analyse IA dépend de la présence d'historiques accessibles pour les équipes/joueurs. Si les identifiants ou les données sont absents, le moteur doit signaler l'insuffisance des données plutôt que d'inventer des statistiques.
- Les probabilités, lorsqu'elles sont proposées, sont des estimations IA heuristiques, non des probabilités garanties ou calibrées. Aucune cote n'est inventée.
- Le règlement automatique ne classe gagnant/perdant que les marchés vainqueur pris en charge lorsque le score final est disponible. Les autres marchés restent en attente.
- Les pronostics sont informatifs et ne garantissent aucun gain. Les paris sportifs comportent un risque de perte.
