# Études Médicales - App de révision

Application mobile pour les étudiants en médecine : flashcards avec répétition espacée (SM-2), Pomodoro, jeu du tableau périodique et gamification avec une créature qui évolue.

## Fonctionnalités (MVP)

- **Authentification** : Inscription et connexion par email + mot de passe (Supabase)
- **Flashcards** : Decks Tableau Périodique et Acides Aminés avec algorithme SM-2
- **Pomodoro** : Timer 25 min focus / 5 min pause
- **Jeu Tableau Périodique** : Associer symboles et noms des éléments
- **Ma Créature** : Évolue avec le temps d'étude et les bonnes réponses
- **Thème** : Mode clair / sombre

## Prérequis

- Node.js 18+
- npm ou yarn
- Expo CLI (`npx expo`)

## Installation

```bash
# Cloner ou ouvrir le projet
cd Application

# Installer les dépendances (déjà fait)
npm install

# Configurer Supabase : créer un fichier .env local
# Copie .env.example et remplace les valeurs
```

## Configuration Supabase

1. Crée un projet sur [supabase.com](https://supabase.com)
2. Dans **Settings > API** : récupère `Project URL` et `anon public key`
3. Dans **Authentication > Providers** : active Email (désactive la confirmation si tu veux tester vite)
4. Crée un fichier `.env` à la racine :

```
EXPO_PUBLIC_SUPABASE_URL=https://ton-projet.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=ta_cle_anon
```

## Lancer l'application

```bash
# Démarrer Expo
npx expo start

# Puis :
# - Appuyer sur "a" pour Android
# - Appuyer sur "i" pour iOS (simulateur)
# - Scanner le QR code avec Expo Go sur ton téléphone
```

## Structure du projet

```
src/
├── components/       # Button, Card
├── contexts/         # AuthContext, ThemeContext
├── data/             # periodicTable, flashcardDecks
├── hooks/            # useSpacedRepetition (SM-2)
├── navigation/       # AppNavigator, types
├── screens/          # Login, Register, Home, Flashcards, Pomodoro, Game, Creature, Profile, Placeholder
├── services/         # supabase, auth
└── theme/            # colors, theme
```

## Bientôt

- Acides gras et glucides
- Jeux générés par IA
- Plus de decks flashcards
- Statistiques hebdomadaires
