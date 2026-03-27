import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, FlatList } from 'react-native';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { GameBackground } from '../../src/components/GameBackground';
import { useThemeStore } from '../../src/store/themeStore'; // Still using store until migration complete

// Mock Data
const MOCK_LEADERBOARD = [
    { id: '1', rank: 1, name: 'CyberNinja', score: 12500 },
    { id: '2', rank: 2, name: 'BlockMaster', score: 10200 },
    { id: '3', rank: 3, name: 'PuzzleQueen', score: 9800 },
    { id: '4', rank: 4, name: 'Rookie99', score: 5400 },
    { id: '5', rank: 5, name: 'Guest_123', score: 3200 },
];

export default function LeaderboardScreen() {
  const router = useRouter();
  const { theme } = useThemeStore(); // Using existing store for colors

  const renderItem = ({ item }: { item: typeof MOCK_LEADERBOARD[0] }) => (
      <View style={[styles.rankItem, { backgroundColor: 'rgba(255,255,255,0.05)', borderColor: 'rgba(255,255,255,0.1)' }]}>
          <View style={styles.rankBadge}>
              <Text style={[styles.rankText, item.rank <= 3 && { color: '#FFD700' }]}>#{item.rank}</Text>
          </View>
          <Text style={styles.pseudo}>{item.name}</Text>
          <Text style={styles.score}>{item.score.toLocaleString()}</Text>
      </View>
  );

  return (
    <GameBackground>
      <View style={styles.container}>
        <StatusBar style="light" />
        
        {/* Header */}
        <View style={styles.header}>
            <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
                <Ionicons name="arrow-back" size={24} color="#fff" />
            </TouchableOpacity>
            <Text style={styles.title}>CLASSEMENT</Text>
            <View style={{ width: 40 }} /> 
        </View>

        {/* Tabs */}
        <View style={styles.tabs}>
            <TouchableOpacity style={[styles.tab, styles.activeTab]}>
                <Text style={[styles.tabText, styles.activeTabText]}>🌍 MONDIAL</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.tab}>
                <Text style={styles.tabText}>👤 MES AMIS</Text>
            </TouchableOpacity>
        </View>

        {/* List */}
        <FlatList
            data={MOCK_LEADERBOARD}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.listContent}
            renderItem={renderItem}
        />

        {/* Footer: My Score */}
        <View style={[styles.footer, { backgroundColor: '#1A1F4A', borderTopColor: 'rgba(255,255,255,0.1)' }]}>
            <Text style={styles.footerText}>Mon Meilleur Score : <Text style={styles.footerScore}>0</Text></Text>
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
  tabs: {
      flexDirection: 'row',
      marginHorizontal: 20,
      marginBottom: 20,
      backgroundColor: 'rgba(0,0,0,0.2)',
      borderRadius: 12,
      padding: 4,
  },
  tab: {
      flex: 1,
      paddingVertical: 12,
      alignItems: 'center',
      borderRadius: 10,
  },
  activeTab: {
      backgroundColor: 'rgba(255,255,255,0.1)',
  },
  tabText: {
      color: 'rgba(255,255,255,0.5)',
      fontWeight: 'bold',
      fontSize: 12,
  },
  activeTabText: {
      color: '#fff',
  },
  listContent: {
      paddingHorizontal: 20,
      gap: 10,
  },
  rankItem: {
      flexDirection: 'row',
      alignItems: 'center',
      padding: 15,
      borderRadius: 12,
      borderWidth: 1,
  },
  rankBadge: {
      width: 40,
      alignItems: 'center',
  },
  rankText: {
      color: '#fff',
      fontWeight: '900',
      fontSize: 16,
  },
  pseudo: {
      flex: 1,
      color: '#fff',
      fontWeight: '600',
      fontSize: 16,
  },
  score: {
      color: '#00FFFF',
      fontWeight: 'bold',
      fontSize: 18,
  },
  footer: {
      padding: 20,
      borderTopWidth: 1,
      alignItems: 'center',
  },
  footerText: {
      color: '#ccc',
      fontSize: 14,
  },
  footerScore: {
      color: '#fff',
      fontWeight: 'bold',
      fontSize: 16,
  }
});
