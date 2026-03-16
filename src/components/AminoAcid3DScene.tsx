/**
 * Représentation 3D simplifiée d'un acide aminé (web uniquement)
 */
import React, { useRef } from 'react';
import { View, StyleSheet, Platform } from 'react-native';
import { Canvas, useFrame } from '@react-three/fiber/native';
import * as THREE from 'three';
import type { AminoAcidStructure } from '../data/aminoAcidStructures';

interface AminoAcid3DSceneProps {
  aminoAcid: AminoAcidStructure;
}

function AminoAcidSpheres({ rColor }: { rColor: string }) {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((_, delta) => {
    if (groupRef.current) {
      groupRef.current.rotation.y += delta * 0.3;
    }
  });

  return (
    <group ref={groupRef}>
      <mesh position={[0, 0, 0]}>
        <sphereGeometry args={[0.25, 16, 16]} />
        <meshStandardMaterial color="#333" />
      </mesh>
      <mesh position={[-0.5, 0.2, 0]}>
        <sphereGeometry args={[0.2, 16, 16]} />
        <meshStandardMaterial color="#3b82f6" />
      </mesh>
      <mesh position={[0.5, 0, 0]}>
        <sphereGeometry args={[0.22, 16, 16]} />
        <meshStandardMaterial color="#333" />
      </mesh>
      <mesh position={[0.5, 0.4, 0.4]}>
        <sphereGeometry args={[0.18, 16, 16]} />
        <meshStandardMaterial color="#ef4444" />
      </mesh>
      <mesh position={[0, 0.5, 0]}>
        <sphereGeometry args={[0.2, 16, 16]} />
        <meshStandardMaterial color={rColor} />
      </mesh>
    </group>
  );
}

export function AminoAcid3DScene({ aminoAcid }: AminoAcid3DSceneProps) {
  if (Platform.OS !== 'web') return null;

  return (
    <View style={styles.wrap}>
      <Canvas
        style={styles.canvas}
        gl={{ antialias: true, alpha: true }}
        camera={{ position: [0, 0, 4], fov: 50 }}
      >
        <ambientLight intensity={0.7} />
        <directionalLight position={[5, 5, 5]} intensity={1.2} />
        <pointLight position={[-3, 3, 2]} intensity={0.5} />
        <AminoAcidSpheres rColor={aminoAcid.rColor} />
      </Canvas>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { width: '100%', height: 200 },
  canvas: { flex: 1, width: '100%', height: 200 },
});
