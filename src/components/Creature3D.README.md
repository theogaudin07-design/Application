# Creature3D - Modèles personnalisés

## Ajouter un modèle GLB animé

1. **Télécharge un modèle** (Mixamo, Sketchfab, ou crée-le dans Blender)
2. **Exporte en .glb** (binaire, plus léger que .gltf)
3. **Place le fichier** dans `assets/creatures/` (ex: `creature_dragon.glb`)
4. **Utilise `useGLTF`** dans Creature3D :

```tsx
import { useGLTF, useAnimations } from '@react-three/drei/native';

function CreatureModel({ modelPath, animationName }: { modelPath: any; animationName: string }) {
  const { scene, animations } = useGLTF(modelPath);
  const { actions } = useAnimations(animations, scene);

  useEffect(() => {
    actions[animationName]?.play();
    return () => actions[animationName]?.stop();
  }, [animationName, actions]);

  return <primitive object={scene} scale={1} />;
}
```

## Optimisation

- Garde les modèles < 2 Mo pour mobile
- Réduis les polygones dans Blender (Decimate modifier)
- Compresse les textures (1024x1024 max)
