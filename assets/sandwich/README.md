# Modèle 3D Sandwich

Place ici tes fichiers pour le rendu 3D du sandwich :

- **sandwich.glb** – Modèle 3D (glTF/GLB)
- **texture.png** / **texture.jpg** – Textures (optionnel, si le .glb n'en inclut pas)

## Rendu actuel

Sans fichier : le composant affiche un **sandwich procédural** (pain, salade, viande, fromage).

Avec `sandwich.glb` : modifie `Sandwich3D.tsx` pour charger ton modèle :

```ts
const SANDWICH_MODEL = require('../../assets/sandwich/sandwich.glb');
// Puis utilise useGLTF(uri) avec useAssets
```

## Sources recommandées (gratuites)

- **Poly Pizza** (Quaternius) : modèles CC0
- **Sketchfab** : filtre "Downloadable" + "Free"
- **Kenney.nl** : assets 3D gratuits

## Gamification

Les sandwiches sont gagnés en :
- Complétant une session Pomodoro (+1)
- Terminant une session Flashcards (+1)

Ils s'affichent dans l'écran Ma Créature.
