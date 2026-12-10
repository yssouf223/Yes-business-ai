# Cahier des charges — YES BUSINESS AI Football Intelligence

## 1. Positionnement

YES BUSINESS AI est l'entreprise et la marque. Son premier produit SaaS est une plateforme d'intelligence football destinée au marché africain, d'abord francophone puis anglophone.

Promesse : aider les utilisateurs à lire les données football et à comprendre les risques d'un pronostic. Ne jamais promettre de gains.

## 2. Utilisateurs

- Visiteur : consulte le calendrier et un aperçu des analyses publiques.
- Membre gratuit : crée un compte, sauvegarde un historique limité et suit les résultats.
- Membre payant : accède à des analyses approfondies, aux tickets avancés et à des filtres supplémentaires lorsque les paiements seront opérationnels.
- Administrateur : contrôle les compétitions prioritaires, les règles de qualité, les plans et les statistiques globales.

## 3. Fonctionnalités MVP

1. Calendrier automatique des matchs programmés, football uniquement.
2. Tri donnant la priorité aux grandes compétitions ; tri chronologique à l'intérieur de chaque niveau de priorité.
3. Logos et noms des équipes fournis par la source.
4. Analyse IA basée sur des données de matchs terminés, confrontations directes si disponibles et données de contexte.
5. Marchés : résultat 1X2, double chance, plus/moins de buts 1,5 / 2,5 / 3,5 et BTTS.
6. Probabilité et niveau de confiance uniquement si les données le justifient.
7. Abstention explicite si les historiques sont trop courts ou incomplets.
8. Tickets indicatifs Ultra Safe, Safe et grosses cotes, sans fabriquer de sélection.
9. Historique privé, résultat final vérifié et bilan gagnant/perdant.
10. Interface responsive mobile-first, en français au lancement.

## 4. Règles d'intégrité des prédictions

- Ne jamais inventer les blessures, compositions, cotes, statistiques, classements ou résultats.
- Distinguer faits observés, interprétations et limites.
- Ne pas assimiler confiance IA et probabilité réelle de gain.
- Un match doit être confirmé à venir par la source avant analyse.
- Un pronostic ne peut être réglé qu'après un score final confirmé.
- En cas de marché non pris en charge ou de données ambiguës, conserver le statut en attente ou s'abstenir.
- Afficher un avertissement clair sur le risque de perte.

## 5. Modèle économique proposé

Les tarifs sont des hypothèses de test et non des prix validés par une étude de marché :

- Gratuit : calendrier et aperçu limité.
- VIP : 2 500 FCFA/mois.
- Premium : 5 000 FCFA/mois.
- Pro : 10 000 FCFA/mois.

Les avantages précis et quotas devront être mesurés avant la mise en vente. Ne pas activer de paiement réel avant la configuration du prestataire, des webhooks signés, des remboursements et de la réconciliation des transactions.

## 6. Architecture cible

- Interface web mobile-first sur GitHub Pages au MVP.
- Cloudflare Worker pour les appels serveur et l'orchestration IA.
- Supabase Auth pour les comptes.
- Supabase PostgreSQL avec RLS pour les données privées.
- Source sportive externe pour calendriers, historiques et scores.
- Prestataire de paiement Mobile Money / cartes avec webhooks côté serveur.

## 7. Prochaines étapes techniques

- Tester et documenter les réponses SportScore sur plusieurs compétitions.
- Contrôler les identifiants d'équipes et le taux de couverture des historiques.
- Ajouter une limite de débit côté Worker et une authentification robuste pour les actions privées.
- Mettre en place une base de résultats de prédictions pour calculer la précision réelle par marché.
- Ajouter les plans, abonnements, transactions et webhooks de paiement.
- Mettre en place des tests automatiques de validation des marchés et de règlement.
