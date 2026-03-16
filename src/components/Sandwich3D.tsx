/**
 * Sandwich 3D - Rendu pour la gamification
 * Charge sandwich_assembly.glb ou fallback procédural
 */
import React, { useRef, Suspense } from 'react';
import { View, Text, StyleSheet, Platform } from 'react-native';
import { useAssets } from 'expo-asset';
import { Canvas, useFrame } from '@react-three/fiber/native';
import { useGLTF } from '@react-three/drei/native';
import * as THREE from 'three';

const SANDWICH_MODEL = require('../../assets/sandwich/sandwich_assembly.glb');

function ProceduralSandwich() {
  const groupRef = useRef<THREE.Group>(null);
  useFrame((_, delta) => {
    if (groupRef.current) {
      groupRef.current.rotation.y += delta * 0.4;
    }
  });
  return (
    <group ref={groupRef}>
      {/* Pain du bas */}
      <mesh position={[0, -0.15, 0]}>
        <boxGeometry args={[0.8, 0.1, 0.5]} />
        <meshStandardMaterial color="#D4A574" roughness={0.8} metalness={0} />
      </mesh>
      {/* Salade */}
      <mesh position={[0, -0.05, 0]}>
        <boxGeometry args={[0.75, 0.04, 0.45]} />
        <meshStandardMaterial color="#22C55E" roughness={0.9} metalness={0} />
      </mesh>
      {/* Viande */}
      <mesh position={[0, 0.02, 0]}>
        <boxGeometry args={[0.7, 0.06, 0.4]} />
        <meshStandardMaterial color="#8B4513" roughness={0.7} metalness={0} />
      </mesh>
      {/* Fromage */}
      <mesh position={[0, 0.08, 0]}>
        <boxGeometry args={[0.72, 0.03, 0.42]} />
        <meshStandardMaterial color="#FFD700" roughness={0.6} metalness={0} />
      </mesh>
      {/* Pain du haut */}
      <mesh position={[0, 0.15, 0]}>
        <boxGeometry args={[0.8, 0.1, 0.5]} />
        <meshStandardMaterial color="#D4A574" roughness={0.8} metalness={0} />
      </mesh>
    </group>
  );
}

function SandwichModel({ uri }: { uri: string }) {
  const groupRef = useRef<THREE.Group>(null);
  const { scene } = useGLTF(uri);
  useFrame((_, delta) => {
    if (groupRef.current) {
      groupRef.current.rotation.y += delta * 0.4;
    }
  });
  return (
    <group ref={groupRef} scale={1.2}>
      <primitive object={scene.clone()} />
    </group>
  );
}

interface Sandwich3DProps {
  size?: number;
  style?: object;
}

export function Sandwich3D({ size = 120, style }: Sandwich3DProps) {
  const [assets] = useAssets([SANDWICH_MODEL]);
  const modelUri = assets?.[0]?.localUri;

  if (Platform.OS !== 'web') {
    return (
      <View style={[styles.fallback, { width: size, height: size }, style]}>
        <Text style={[styles.emoji, { fontSize: size * 0.6 }]}>🥪</Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, { width: size, height: size }, style]}>
      <Canvas
        camera={{ position: [0, 0, 2], fov: 50 }}
        gl={{ antialias: true, alpha: true }}
      >
        <ambientLight intensity={0.7} />
        <directionalLight position={[5, 5, 5]} intensity={1.2} />
        <pointLight position={[-2, 2, 2]} intensity={0.5} />
        <Suspense fallback={<ProceduralSandwich />}>
          {modelUri ? <SandwichModel uri={modelUri} /> : <ProceduralSandwich />}
        </Suspense>
      </Canvas>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: 'rgba(0,0,0,0.03)',
  },
  fallback: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  emoji: {},
});
