# Déployer le moteur IA YES BUSINESS AI (Android ou ordinateur)

L'interface publique est servie par GitHub Pages. Le moteur d'analyse football fonctionne dans un Cloudflare Worker séparé.

## Déploiement

1. Ouvrir https://dash.cloudflare.com/ et choisir le compte qui possède l'allocation Workers AI.
2. Aller dans **Workers & Pages** puis créer ou importer un Worker depuis le dépôt `yssouf223/Yes-business-ai`.
3. Nommer le Worker `yes-business-ai-api`.
4. Utiliser `npx wrangler deploy` comme commande de déploiement.
5. Vérifier que le binding **AI** est présent dans Settings > Bindings.
6. Vérifier que l'adresse Worker configurée dans `index.html` correspond à l'URL publique du Worker.
7. Après chaque changement, vérifier les journaux du Worker et tester un match programmé réel.

## Configuration

- Le fichier `wrangler.toml` définit le nom du Worker, son entrée `worker/index.js` et le binding Workers AI.
- L'origine autorisée est actuellement `https://yssouf223.github.io` dans `worker/index.js`.
- Les clés Supabase publiques peuvent être utilisées côté navigateur avec RLS. Ne jamais mettre une clé secrète ou service-role dans le code public.
- Le modèle IA actuel est `@cf/zai-org/glm-4.7-flash`.

## Sécurité et limites actuelles

- Le Worker accepte les requêtes d'analyse provenant de l'origine GitHub Pages configurée.
- L'analyse automatique publique n'est pas encore protégée par une authentification utilisateur ni par une limite de débit dédiée. Avant une ouverture commerciale à grande échelle, ajouter une protection anti-abus côté serveur.
- L'historique utilisateur est protégé par les politiques RLS de Supabase.
- Le système de paiement n'est pas encore connecté. Le fichier `supabase/billing.sql` prépare uniquement les tables de facturation ; il ne déclenche aucun paiement.
- Les quotas Workers AI et les limites du fournisseur sportif peuvent interrompre temporairement les analyses.

## Vérifications après déploiement

- Charger la page GitHub Pages sur téléphone et ordinateur.
- Vérifier que les matchs à venir s'affichent.
- Tester l'analyse d'un match confirmé à venir.
- Vérifier qu'un match sans historique suffisant produit une abstention.
- Créer un compte, enregistrer un pronostic et vérifier l'historique.
- Vérifier qu'un résultat n'est réglé qu'après confirmation d'un score final.
