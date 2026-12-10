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
- La clé Supabase publishable est publique par conception et peut être utilisée côté navigateur avec RLS. Ne jamais mettre une clé secrète ou service-role dans le code public.
- Le modèle IA actuel est `@cf/zai-org/glm-4.7-flash`.

## Sécurité — état réel du code audité

Les contrôles ci-dessous sont des prérequis avant une commercialisation. Ne pas considérer le système comme sécurisé pour des utilisateurs payants tant qu'ils ne sont pas traités.

- **Worker :** le code vérifie l'origine et valide désormais le jeton Bearer Supabase auprès de l'endpoint Auth `/auth/v1/user`. Les appels sans session valide sont refusés. CORS seul ne serait pas une authentification.
- **Worker :** aucune limite de débit dédiée n'est implémentée. Ajouter un contrôle anti-abus côté serveur avant une ouverture publique à grande échelle.
- **Pronostics :** le script `supabase/sports-predictions.sql` accorde actuellement aux utilisateurs authentifiés les droits UPDATE et DELETE sur leurs propres lignes. La politique RLS limite les lignes à leur propriétaire, mais n'empêche pas ce propriétaire de modifier lui-même `outcome_status`, `actual_result` ou `settled_at`. Le bilan gagnant/perdant n'est donc pas une preuve indépendante de performance.
- **Règlement :** le navigateur appelle actuellement l'API sportive puis écrit lui-même le résultat dans Supabase. Déplacer cette opération dans un traitement serveur de confiance ; retirer ensuite les droits UPDATE/DELETE du client.
- **Historique :** la lecture et l'insertion restent limitées à l'utilisateur par les politiques RLS existantes. Cela protège la confidentialité des lignes, mais ne garantit pas leur intégrité.
- **Paiements :** le système n'est pas connecté. `supabase/billing.sql` prépare uniquement les tables de facturation ; il ne déclenche aucun paiement.

## Migration Supabase à appliquer avant les tests

1. Faire une sauvegarde du projet Supabase.
2. Ouvrir le SQL Editor du projet.
3. Exécuter le fichier `supabase/integrity-hardening.sql` depuis le dépôt.
4. Vérifier que les utilisateurs peuvent toujours lire et insérer leurs propres pronostics.
5. Vérifier qu'un utilisateur authentifié ne peut plus modifier ni supprimer une ligne et ne peut pas définir `outcome_status`, `actual_result`, `settled_at` ou `outcome_verified`.

Cette migration n'est pas exécutée automatiquement par GitHub. Après son application, les nouveaux pronostics resteront en attente tant que le service de règlement serveur n'est pas déployé. Les anciens résultats seront conservés mais marqués non vérifiés.

Le Worker doit être redéployé sur Cloudflare après cette modification. Le déploiement GitHub Pages ne met pas à jour le Worker.

## Vérifications après déploiement

- Charger la page GitHub Pages sur téléphone et ordinateur.
- Vérifier que les matchs à venir s'affichent et que les dates sont cohérentes.
- Tester l'analyse d'un match confirmé à venir.
- Vérifier qu'un match sans historique suffisant produit une abstention.
- Créer un compte, enregistrer un pronostic et vérifier l'historique.
- Vérifier le règlement uniquement avec un score final confirmé par la source.
- Tester les erreurs API, les quotas et les appels non autorisés.
- Avant lancement commercial, vérifier qu'un utilisateur ne peut pas falsifier un résultat depuis son navigateur ou via l'API Supabase.
