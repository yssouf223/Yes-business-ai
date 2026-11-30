# YES PRONOSTICS AI

Plateforme d'analyse sportive hybride pour le football, le basketball et le tennis.

## Fonctionnalités actuelles
- Authentification sécurisée avec Supabase.
- Saisie des statistiques et du contexte vérifiés par l'utilisateur.
- Calcul de probabilité implicite brute à partir de la cote décimale.
- Calcul de l'écart entre probabilité estimée et probabilité implicite.
- Calcul de valeur attendue théorique (EV).
- Rapport d'analyse IA prudent, sans invention de données.
- Historique privé des analyses avec Row Level Security Supabase.

## Architecture
- Interface : GitHub Pages (index.html).
- Authentification et stockage : Supabase.
- API d'analyse : Cloudflare Worker (worker/index.js).
- Modèle : Cloudflare Workers AI.

## Configuration Supabase
Exécuter le fichier supabase/sports-predictions.sql dans l'éditeur SQL du projet Supabase pour créer la table privée d'historique.

## Limites importantes
La version actuelle ne récupère pas automatiquement les calendriers, statistiques, compositions, blessures ou cotes en direct. L'utilisateur doit saisir des données vérifiées et une probabilité estimée. L'IA rédige l'analyse à partir de ces données, mais ne certifie pas cette probabilité. Les probabilités implicites affichées ne sont pas corrigées de la marge du bookmaker.

Les pronostics sont informatifs et ne garantissent aucun gain. Les paris sportifs comportent un risque de perte.
