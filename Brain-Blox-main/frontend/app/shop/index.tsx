import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { GameBackground } from '../../src/components/GameBackground';

export default function ShopScreen() {
  const router = useRouter();

  return (
    <GameBackground>
      <View style={styles.container}>
        <StatusBar style="light" />
        
        <View style={styles.header}>
            <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
                <Ionicons name="arrow-back" size={24} color="#fff" />
            </TouchableOpacity>
            <Text style={styles.title}>BOUTIQUE</Text>
            <View style={{ width: 40 }} /> 
        </View>

        <View style={styles.content}>
            <Ionicons name="cart" size={64} color="rgba(255,255,255,0.2)" />
            <Text style={styles.text}>Bientôt disponible</Text>
        </View>
      </View>
    </GameBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: 20,
      paddingTop: 60,
  },
  backBtn: {
      padding: 10,
      backgroundColor: 'rgba(255,255,255,0.1)',
      borderRadius: 12,
  },
  title: {
      color: '#fff',
      fontSize: 20,
      fontWeight: 'bold',
      letterSpacing: 2,
  },
  content: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      gap: 20,
  },
  text: {
      color: 'rgba(255,255,255,0.5)',
      fontSize: 16,
      fontWeight: '600',
  }
});
