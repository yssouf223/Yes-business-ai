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
