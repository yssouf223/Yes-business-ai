# Audit technique — YES BUSINESS AI Football Intelligence

Date de l'audit : 10 décembre 2026  
Branche examinée : `main`  
Dernier commit examiné : `88c9ce8c1d1a1582e6794df7b7cc2b1dce6498cd`

## État du déploiement web

Le workflow GitHub Pages associé au dernier commit a terminé avec la conclusion `success`. Cela confirme la construction et le déploiement GitHub Pages, mais ne valide pas à lui seul les appels Supabase, l'API sportive ou le Worker Cloudflare.

## Risques constatés

### 1. Intégrité des résultats — priorité critique

Le script `supabase/sports-predictions.sql` accorde `UPDATE` et `DELETE` aux utilisateurs authentifiés sur leurs propres pronostics. La politique RLS vérifie le propriétaire de la ligne, mais ne limite pas les colonnes modifiables. Un utilisateur peut donc modifier le statut, le score final et la date de règlement de ses propres pronostics.

Le frontend exécute aussi le règlement dans `settlePending()` et envoie les mises à jour directement à Supabase. Le taux de réussite affiché ne doit pas être présenté comme une performance auditée.

**Correction requise :** déplacer le règlement dans un traitement serveur de confiance qui vérifie l'identifiant du match, le score et le statut final auprès de la source sportive. Révoquer ensuite les droits client de modification/suppression des pronostics et n'autoriser les changements de résultat qu'au serveur.

### 2. Protection de l'API Worker — priorité élevée

Le Worker vérifie l'origine HTTP et le mode d'analyse. Il ne valide pas le jeton Supabase transmis dans l'en-tête `Authorization`. L'origine/CORS n'est pas une authentification : des appels directs peuvent contourner la restriction du navigateur. Aucune limite de débit dédiée n'est présente dans le code examiné.

**Correction requise :** vérifier cryptographiquement les jetons utilisateur côté Worker, appliquer une limite de débit, plafonner les requêtes et journaliser les abus sans exposer de données personnelles.

### 3. Qualité des données et du modèle — priorité élevée

Le Worker impose un minimum de trois résultats récents exploitables par équipe avant de publier une sélection. C'est une bonne règle de prudence, mais ce seuil ne prouve pas la calibration des probabilités. Les statistiques doivent être évaluées sur des prédictions archivées et des résultats finaux confirmés, séparément par marché et compétition.

**Correction requise :** constituer un historique non modifiable côté client, mesurer le taux de réussite, la couverture, la calibration et les performances par marché. Ne pas fabriquer de cote ni promettre de gain.

### 4. Paiements — non activés

Les plans tarifaires et les tables de facturation sont préparés, mais aucun prestataire, checkout, webhook signé ou mécanisme de remboursement n'est connecté. Les offres payantes doivent rester désactivées.

## Ordre de travail recommandé

1. Mettre en place le règlement serveur et protéger les colonnes de résultat.
2. Authentifier les requêtes du Worker et ajouter le rate limiting.
3. Tester les réponses réelles de SportScore et les identifiants des matchs.
4. Créer un protocole de backtest mesurant les résultats sans falsification.
5. Tester l'application sur mobile et vérifier les erreurs de bout en bout.
6. Connecter un prestataire de paiement seulement après les étapes précédentes.

## Limites de cet audit

Cet audit porte sur les fichiers publics du dépôt GitHub. Il ne donne pas accès aux paramètres réels du projet Supabase, aux secrets Cloudflare, aux journaux du Worker ni à l'état réel des données en base. Aucune migration SQL n'a été exécutée et aucun Worker Cloudflare n'a été déployé pendant cet audit.


## Mise à jour — durcissement du 10 décembre 2026

Les changements suivants ont été enregistrés dans le dépôt après l'audit initial :

- `supabase/integrity-hardening.sql` ajoute `outcome_verified`, conserve les anciens résultats mais les marque non vérifiés, retire aux utilisateurs les droits UPDATE et DELETE et limite l'INSERT aux colonnes de pronostic.
- `index.html` ne tente plus de régler les matchs depuis le navigateur. Les anciens résultats ne sont plus comptés dans le taux de réussite tant qu'ils ne portent pas `outcome_verified = true`. Les cartes les affichent comme « NON VÉRIFIÉ ».
- Les nouveaux pronostics restent en attente. C'est volontaire : aucun service de règlement serveur n'est encore déployé.

### Action Supabase nécessaire

Le fichier `supabase/integrity-hardening.sql` doit être exécuté dans le SQL Editor du projet Supabase après une sauvegarde. Le commit GitHub ne modifie pas automatiquement la base de données.

### Ce qui reste ouvert

- Développer et déployer un service de règlement serveur utilisant une source de scores finale vérifiée.
- Lui seul devra pouvoir écrire `outcome_status`, `actual_result`, `settled_at` et `outcome_verified`.
- Ajouter l'authentification réelle du Worker et une limitation de débit.
- Vérifier le fonctionnement de bout en bout après exécution de la migration.

Tant que ces étapes ne sont pas réalisées, les taux de réussite doivent être considérés comme indisponibles et les anciens résultats comme non certifiés.


### Mise à jour — authentification du moteur IA

- Le Worker vérifie maintenant le jeton Bearer auprès de Supabase Auth avant de traiter une analyse.
- L'interface transmet le jeton pour les analyses automatiques et manuelles.
- Les visiteurs non connectés peuvent encore consulter le calendrier, mais doivent se connecter pour lancer des analyses.
- Cette protection ne remplace pas une limitation de débit. Le rate limiting reste à mettre en place.
- Le code Worker n'est pas considéré comme actif tant qu'il n'a pas été redéployé sur Cloudflare et testé avec une session valide et une session expirée.
