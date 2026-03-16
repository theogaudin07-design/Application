/**
 * Créature 3D - Modèles réels haute qualité avec animations
 * Progression : Canard → Renard → Dragon → Personnage (Khronos glTF)
 */
import React, { useRef, Suspense, useEffect } from 'react';
import { View, Text, StyleSheet, Platform, LogBox } from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, withRepeat, withSequence, withTiming } from 'react-native-reanimated';
import { useAssets } from 'expo-asset';
import { Canvas, useFrame } from '@react-three/fiber/native';
import { useGLTF, useAnimations } from '@react-three/drei/native';
import * as THREE from 'three';

// Modèles uniques (pour useAssets)
const ASSET_MODELS = [
  require('../../assets/creatures/duck.glb'),
  require('../../assets/creatures/fox.glb'),
  require('../../assets/creatures/dragon.glb'),
  require('../../assets/creatures/character.glb'),
];

LogBox.ignoreLogs(["EXGL: gl.pixelStorei() doesn't support this parameter yet!"]);

// Index par niveau : 0,1=duck | 2,3=fox | 4,5=dragon | 6,7=character
const MODEL_INDEX_BY_LEVEL = [0, 0, 1, 1, 2, 2, 3, 3];

// Échelles adaptées à chaque modèle (Dragon = très détaillé, CesiumMan = moyen)
const SCALE_BY_LEVEL = [1.2, 1.1, 0.8, 0.85, 0.15, 0.18, 0.6, 0.65];

function AnimatedCreatureEmoji({ emoji }: { emoji: string }) {
  const scale = useSharedValue(1);
  useEffect(() => {
    scale.value = withRepeat(
      withSequence(
        withTiming(1.08, { duration: 800 }),
        withTiming(1, { duration: 800 })
      ),
      -1,
      true
    );
  }, []);
  const animatedStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  return (
    <Animated.View style={[styles.emojiWrap, animatedStyle]}>
      <Text style={styles.emoji}>{emoji}</Text>
    </Animated.View>
  );
}

function CreatureModel({ level, assetUris }: { level: number; assetUris: (string | undefined)[] }) {
  const modelIndex = Math.min(level, MODEL_INDEX_BY_LEVEL.length - 1);
  const assetIndex = MODEL_INDEX_BY_LEVEL[modelIndex];
  const uri = assetUris[assetIndex];
  const scale = SCALE_BY_LEVEL[modelIndex];

  if (!uri) return null;

  const { scene, animations } = useGLTF(uri);
  const groupRef = useRef<THREE.Group>(null);

  // Animations : utiliser la scene originale pour que le mixer fonctionne
  const { actions, names } = useAnimations(animations, scene);
  const timeRef = useRef(0);

  React.useEffect(() => {
    const animName = names.find((n) => n.toLowerCase().includes('walk'))
      || names.find((n) => n.toLowerCase().includes('run'))
      || names.find((n) => n.toLowerCase().includes('idle'))
      || names[0];
    if (animName && actions[animName]) {
      actions[animName].reset().fadeIn(0.3).play();
      return () => {
        actions[animName]?.fadeOut(0.2);
      };
    }
  }, [actions, names]);

  useFrame((_, delta) => {
    timeRef.current += delta;
    if (groupRef.current) {
      groupRef.current.rotation.y = timeRef.current * 0.2;
    }
  });

  return (
    <group ref={groupRef} scale={scale} position={[0, -0.35, 0]}>
      <primitive object={scene} />
    </group>
  );
}

function CreatureModelFallback({ level }: { level: number }) {
  const groupRef = useRef<THREE.Group>(null);
  const timeRef = useRef(0);

  useFrame((_, delta) => {
    timeRef.current += delta;
    if (groupRef.current) {
      groupRef.current.rotation.y = timeRef.current * 0.3;
    }
  });

  return (
    <group ref={groupRef}>
      <mesh>
        <sphereGeometry args={[0.5, 32, 32]} />
        <meshStandardMaterial color="#f4d03f" roughness={0.4} metalness={0.1} />
      </mesh>
    </group>
  );
}

interface Creature3DProps {
  level: number;
  emojiFallback?: string;
  style?: object;
  selectedLineId?: string; // conservé pour compatibilité, non utilisé (avatars 3D personnalisés retirés)
}

export function Creature3D({ level = 0, emojiFallback = '🐣', style }: Creature3DProps) {
  const [assets] = useAssets(ASSET_MODELS);
  const assetUris: (string | undefined)[] = assets?.map((a) => (a?.localUri != null ? a.localUri : undefined)) ?? [];
  const modelIndex = MODEL_INDEX_BY_LEVEL[Math.min(level, 7)];

  // Sur mobile : fallback emoji animé (3D uniquement sur web)
  if (Platform.OS !== 'web') {
    return (
      <View style={[styles.container, styles.fallback, style]}>
        <AnimatedCreatureEmoji emoji={emojiFallback} />
      </View>
    );
  }

  return (
    <View style={[styles.container, style]}>
      <Canvas
        style={styles.canvas}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        camera={{ position: [0, 0, 3], fov: 40 }}
        dpr={1}
      >
        <ambientLight intensity={0.6} />
        <directionalLight position={[5, 8, 5]} intensity={1.5} castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-0.0001} />
        <directionalLight position={[-4, 4, 3]} intensity={0.6} />
        <pointLight position={[0, 3, 4]} intensity={1} color="#fff8e7" />
        <pointLight position={[-2, -1, 2]} intensity={0.3} color="#e8f4ff" />
        <Suspense fallback={<CreatureModelFallback level={level} />}>
          {assetUris[modelIndex] ? (
            <CreatureModel level={level} assetUris={assetUris} />
          ) : (
            <CreatureModelFallback level={level} />
          )}
        </Suspense>
      </Canvas>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: 220,
    height: 220,
    alignSelf: 'center',
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: 'rgba(0,0,0,0.03)',
  },
  canvas: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  fallback: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  emojiWrap: { justifyContent: 'center', alignItems: 'center' },
  emoji: { fontSize: 80 },
});
