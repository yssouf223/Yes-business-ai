# YES BUSINESS AI — Football Intelligence

YES BUSINESS AI est une plateforme SaaS africaine d'analyse statistique et de pronostics football. Le dépôt conserve le nom de l'entreprise **YES BUSINESS AI** ; le produit de lancement est son module **Football Intelligence**.

## Produit

- Calendrier automatique des rencontres de football à venir.
- Priorité d'affichage aux grandes compétitions reconnues.
- Logos des équipes lorsqu'ils sont fournis par la source.
- Analyse d'un match à partir des résultats récents vérifiables et des confrontations directes disponibles.
- Marchés football pris en charge : 1X2, double chance, totaux de buts et les deux équipes marquent.
- Abstention obligatoire lorsque les données sont insuffisantes.
- Historique privé des pronostics et règlement après réception d'un score final vérifié.
- Trois tickets indicatifs : Ultra Safe, Safe et grosses cotes. Aucun ticket n'est créé si les critères minimums ne sont pas atteints.

## Architecture actuelle

- **Interface :** GitHub Pages, fichier `index.html`.
- **Authentification et historique :** Supabase Auth + PostgreSQL + Row Level Security.
- **API d'analyse :** Cloudflare Worker dans `worker/index.js`.
- **Modèle IA :** Cloudflare Workers AI, `@cf/zai-org/glm-4.7-flash`.
- **Calendrier, historiques et scores :** SportScore Public API.

## Démarrage et déploiement

1. GitHub Pages sert le dépôt depuis la branche `main`.
2. Le Worker est configuré dans `wrangler.toml` et utilise le binding Workers AI `AI`.
3. Les variables publiques Supabase sont dans la configuration du projet. Aucune clé secrète ne doit être ajoutée au navigateur.
4. Exécuter les migrations SQL dans Supabase SQL Editor dans l'ordre indiqué par les fichiers concernés.
5. Le Worker n'accepte actuellement que les requêtes provenant de l'origine GitHub Pages configurée dans son code.

Voir [worker/DEPLOY.md](worker/DEPLOY.md) pour les étapes de déploiement.

## Données, fiabilité et limites

- Les données de calendrier, historiques et scores dépendent de la disponibilité et de la qualité de SportScore.
- Les probabilités IA sont des estimations heuristiques, non des probabilités calibrées et encore moins des garanties.
- Le moteur doit s'abstenir si les deux équipes ne disposent pas d'au moins trois résultats récents vérifiables.
- Les combinés affichent une estimation indicative obtenue en multipliant les estimations individuelles ; cette approximation ne modélise pas toutes les dépendances entre événements.
- Les cotes de bookmakers ne sont pas inventées.
- Les pronostics sont informatifs. Les paris sportifs comportent un risque de perte et aucun gain n'est garanti.

## État du produit

Le dépôt contient un MVP fonctionnel : calendrier, analyses, authentification, enregistrement privé et historique. Les étapes suivantes sont la validation complète de l'API sportive, le contrôle des performances du modèle, les tests de règlement, puis l'intégration d'un prestataire de paiement mobile money adapté aux pays ciblés. Les abonnements ne sont pas considérés comme actifs tant que les paiements et webhooks ne sont pas configurés et testés.
