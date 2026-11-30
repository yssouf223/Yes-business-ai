# Déployer le moteur IA YES BUSINESS AI (Android ou ordinateur)

Le site public reste sur GitHub Pages. Le moteur IA fonctionne dans un Cloudflare Worker séparé.

## Déploiement depuis le tableau de bord Cloudflare

1. Ouvrir https://dash.cloudflare.com/ et se connecter au compte Cloudflare qui possède l'allocation Workers AI gratuite.
2. Aller dans **Workers & Pages** puis **Create** > **Import a repository**.
3. Connecter GitHub si Cloudflare le demande, puis choisir `yssouf223/Yes-business-ai`.
4. Nommer le Worker `yes-business-ai-api`.
5. Dans les paramètres de build, choisir **Deploy command** : `npx wrangler deploy`. Le fichier `wrangler.toml` à la racine indique déjà le point d'entrée `worker/index.js` et le binding AI.
6. Lancer le déploiement. Vérifier que le binding **AI** apparaît dans Settings > Bindings. La configuration du dépôt le déclare déjà.
7. Copier l'adresse publique du Worker affichée par Cloudflare (elle se termine par `.workers.dev`).

## Sécurité et fonctionnement

- Le navigateur transmet uniquement le jeton de session Supabase de l'utilisateur connecté.
- Le Worker valide ce jeton auprès de Supabase Auth avant toute génération.
- Le Worker appelle le modèle `@cf/zai-org/glm-4.7-flash` via le binding AI. Aucun token Cloudflare privé ou clé de service Supabase n'est placé dans le site.
- CORS n'autorise que `https://yssouf223.github.io`.
- Les entrées sont limitées en taille et le résultat est plafonné à 700 tokens.
- L'offre Workers AI Free annonce 10 000 Neurons par jour. Les requêtes cessent si le quota quotidien est dépassé.

## Après le déploiement

L'adresse `.workers.dev` devra être ajoutée dans la configuration du site pour connecter le formulaire marketing à l'API. Ne publiez jamais un Cloudflare API token ni une clé Supabase secrète dans GitHub ou dans le navigateur.

<!-- Git-connected deployment trigger: 2026-11-30 -->

<!-- Cloudflare build trigger check: 2026-11-30 19:xx UTC -->
