/**
 * Visualisation 3D premium - anatomie corps humain
 * Éclairage studio, matériaux PBR, rendu haute qualité
 */
import React, { useRef, useState } from 'react';
import { View, StyleSheet, Platform, Text } from 'react-native';
import { Canvas, useFrame } from '@react-three/fiber/native';
import * as THREE from 'three';
import type { AnatomyRegion, AnatomyStructure } from '../data/anatomyRegions';

interface Anatomy3DSceneProps {
  region: AnatomyRegion;
  discoveredIds: string[];
  onDiscover: (structureId: string) => void;
  selectedStructure: AnatomyStructure | null;
  onSelectStructure: (s: AnatomyStructure | null) => void;
}

function BodyPart({
  structure,
  discovered,
  selected,
  onTap,
}: {
  structure: AnatomyStructure;
  discovered: boolean;
  selected: boolean;
  onTap: () => void;
}) {
  const meshRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);
  const pos = structure.position ?? [0, 0, 0];
  const scale = structure.scale ?? 0.1;
  const color = selected ? '#22c55e' : discovered ? '#6366F1' : hovered ? '#F59E0B' : '#64748b';

  useFrame((_, delta) => {
    if (meshRef.current) {
      meshRef.current.rotation.y += delta * (selected ? 0.8 : 0.4);
    }
  });

  return (
    <mesh
      ref={meshRef}
      position={pos}
      scale={scale}
      onClick={(e) => {
        e.stopPropagation();
        onTap();
      }}
      onPointerOver={() => setHovered(true)}
      onPointerOut={() => setHovered(false)}
    >
      <sphereGeometry args={[1, 32, 32]} />
      <meshStandardMaterial
        color={color}
        transparent
        opacity={discovered ? 0.95 : 0.7}
        roughness={0.25}
        metalness={0.15}
        envMapIntensity={1.2}
      />
    </mesh>
  );
}

function AnatomyModel({ region, discoveredIds, onDiscover, selectedStructure, onSelectStructure }: Anatomy3DSceneProps) {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((_, delta) => {
    if (groupRef.current) {
      groupRef.current.rotation.y += delta * 0.15;
    }
  });

  const handleTap = (s: AnatomyStructure) => {
    onSelectStructure(s);
    if (!discoveredIds.includes(s.id)) {
      onDiscover(s.id);
    }
  };

  return (
    <group ref={groupRef}>
      {region.structures.map((s) => (
        <BodyPart
          key={s.id}
          structure={s}
          discovered={discoveredIds.includes(s.id)}
          selected={selectedStructure?.id === s.id}
          onTap={() => handleTap(s)}
        />
      ))}
    </group>
  );
}

export function Anatomy3DScene(props: Anatomy3DSceneProps) {
  if (Platform.OS !== 'web') {
    return (
      <View style={[styles.wrap, styles.fallback]}>
        <Text style={styles.fallbackText}>🦴 Visualisation 3D sur le web</Text>
        <Text style={styles.fallbackSub}>Sur mobile : explore les régions ci-dessous</Text>
      </View>
    );
  }

  return (
    <View style={styles.wrap}>
      <Canvas
        style={styles.canvas}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        camera={{ position: [0, 1, 2.5], fov: 48 }}
      >
        <color attach="background" args={['#0f172a']} />
        <ambientLight intensity={0.35} />
        <directionalLight position={[8, 10, 6]} intensity={1.4} castShadow shadow-mapSize={[1024, 1024]} shadow-bias={-0.0001} />
        <directionalLight position={[-5, 5, 4]} intensity={0.6} color="#a5b4fc" />
        <pointLight position={[0, 2, 3]} intensity={0.8} color="#c7d2fe" />
        <pointLight position={[-2, 0, 2]} intensity={0.3} color="#818cf8" />
        <AnatomyModel {...props} />
      </Canvas>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { width: '100%', height: 300, borderRadius: 20, overflow: 'hidden' },
  canvas: { flex: 1, width: '100%', height: 300 },
  fallback: { backgroundColor: 'rgba(15,23,42,0.9)', borderRadius: 20, justifyContent: 'center', alignItems: 'center' },
  fallbackText: { fontSize: 18, fontWeight: '600', color: '#94a3b8' },
  fallbackSub: { fontSize: 14, color: '#64748b', marginTop: 8 },
});
