# Modèles 3D des créatures

## Modèles actuels (Khronos glTF Sample Models)
- **duck.glb** – Canard (niveaux 0-1, œuf/poussin)
- **fox.glb** – Renard animé (niveaux 2-3)
- **dragon.glb** – Dragon Stanford (niveaux 4-5)
- **character.glb** – CesiumMan (niveaux 6-7, forme finale)

Téléchargement : `npm run download-creatures`

## Remplacer par des créatures encore plus qualitatives

### 1. Quaternius (CC0, gratuit)
- **Poly Pizza** : https://poly.pizza/u/Quaternius
- Packs recommandés :
  - **Ultimate Monsters** – Dragons, monstres
  - **Animated Animals** – Oiseaux, animaux
- Télécharge les .glb et place-les ici

### 2. Sketchfab (vérifier la licence)
- Dragon Egg, Hatchling, etc.
- Filtre : "Downloadable" + "Free"

### 3. Noms de fichiers suggérés
Remplace dans `Creature3D.tsx` (MODELS_BY_LEVEL) :
- `egg.glb` – Œuf (niveau 0)
- `chick.glb` – Poussin (niveau 1)
- `bird.glb` – Oiseau (niveaux 2-3)
- `dragon.glb` – Dragon (niveaux 4-6)
- `star.glb` – Forme finale (niveau 7)

### 4. Télécharger les modèles par défaut
```bash
npm run download-creatures
```
