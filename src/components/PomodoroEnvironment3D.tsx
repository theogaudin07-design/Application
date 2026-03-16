/**
 * Environnement 3D paisible pour le Pomodoro
 * Clairière, sentier, rivière, montagnes - évolue avec les sessions
 */
import React, { useRef } from 'react';
import { View, Text, StyleSheet, Platform } from 'react-native';
import { Canvas, useFrame } from '@react-three/fiber/native';
import * as THREE from 'three';

interface PomodoroEnvironment3DProps {
  /** Nombre de sessions Pomodoro complétées - débloque des éléments */
  sessionsCompleted: number;
  /** Phase actuelle pour l'ambiance */
  phase?: 'work' | 'break';
  style?: object;
}

function Ground() {
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
      <planeGeometry args={[20, 20]} />
      <meshStandardMaterial color="#4ade80" roughness={0.9} metalness={0} />
    </mesh>
  );
}

function Path() {
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
      <planeGeometry args={[2, 12]} />
      <meshStandardMaterial color="#a16207" roughness={0.95} metalness={0} />
    </mesh>
  );
}

function Tree({ x, z }: { x: number; z: number }) {
  return (
    <group position={[x, 0.5, z]}>
      <mesh castShadow>
        <cylinderGeometry args={[0.1, 0.15, 0.5, 8]} />
        <meshStandardMaterial color="#78350f" roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.6, 0]} castShadow>
        <coneGeometry args={[0.4, 1, 8]} />
        <meshStandardMaterial color="#166534" roughness={0.8} />
      </mesh>
    </group>
  );
}

function River() {
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[3, 0.02, 2]}>
      <planeGeometry args={[2, 8]} />
      <meshStandardMaterial color="#0ea5e9" roughness={0.3} metalness={0.1} />
    </mesh>
  );
}

function Mountain({ x, z, scale }: { x: number; z: number; scale: number }) {
  return (
    <mesh position={[x, scale * 0.5, z]} castShadow>
      <coneGeometry args={[scale, scale * 2, 6]} />
      <meshStandardMaterial color="#94a3b8" roughness={0.8} metalness={0} />
    </mesh>
  );
}

function SceneContent({ sessions }: { sessions: number }) {
  const groupRef = useRef<THREE.Group>(null);
  useFrame((_, delta) => {
    if (groupRef.current) {
      groupRef.current.rotation.y += delta * 0.02;
    }
  });

  // Évolution : clairière (0) → sentier (1) → arbres (2) → rivière (3) → montagnes (5)
  const showPath = sessions >= 1;
  const showTrees = sessions >= 2;
  const showRiver = sessions >= 3;
  const showMountains = sessions >= 5;

  return (
    <group ref={groupRef}>
      <Ground />
      {showPath && <Path />}
      {showTrees && (
        <>
          <Tree x={-2} z={-1} />
          <Tree x={2} z={1} />
          <Tree x={-1.5} z={2} />
        </>
      )}
      {showRiver && <River />}
      {showMountains && (
        <>
          <Mountain x={-6} z={-4} scale={1.5} />
          <Mountain x={6} z={-3} scale={1.2} />
          <Mountain x={-4} z={-5} scale={1} />
        </>
      )}
    </group>
  );
}

export function PomodoroEnvironment3D({
  sessionsCompleted = 0,
  phase = 'work',
  style,
}: PomodoroEnvironment3DProps) {
  if (Platform.OS !== 'web') {
    return (
      <View style={[styles.fallback, style]}>
        <Text style={styles.emoji}>🌲</Text>
        <Text style={styles.fallbackText}>Environnement paisible</Text>
        <Text style={styles.fallbackHint}>{sessionsCompleted} session(s) complétée(s)</Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, style]}>
      <Canvas
        camera={{ position: [0, 4, 6], fov: 50 }}
        gl={{ antialias: true, alpha: true }}
        shadows
      >
        <ambientLight intensity={0.6} />
        <directionalLight
          position={[10, 15, 10]}
          intensity={1.2}
          castShadow
          shadow-mapSize={[512, 512]}
        />
        <pointLight position={[-5, 5, 5]} intensity={0.4} color="#fef3c7" />
        <SceneContent sessions={sessionsCompleted} />
      </Canvas>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    height: 180,
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: '#dcfce7',
  },
  fallback: {
    height: 120,
    borderRadius: 16,
    backgroundColor: '#dcfce7',
    justifyContent: 'center',
    alignItems: 'center',
  },
  emoji: { fontSize: 48 },
  fallbackText: { fontSize: 14, color: '#166534', marginTop: 8 },
  fallbackHint: { fontSize: 12, color: '#4ade80', marginTop: 4 },
});
