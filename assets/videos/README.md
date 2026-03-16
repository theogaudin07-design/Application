# Vidéos Classroom

Les vidéos sont hébergées directement dans l'application (pas YouTube).

## Installation

```bash
npm run download-videos
```

Télécharge les vidéos d'exemple depuis Google Sample Videos.

## Remplacer par tes cours

1. Place tes fichiers `.mp4` dans ce dossier
2. Mets à jour `src/data/courseModules.ts` avec les bons `require()` :

```ts
videoSource: require('../../assets/videos/ton-cours.mp4'),
```

## Formats supportés

- MP4 (H.264) recommandé pour compatibilité iOS/Android
