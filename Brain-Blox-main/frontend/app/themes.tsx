import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';

const THEMES = [
    { id: 'neon', name: 'NEON CYBER', color: '#00FFFF', active: true },
    { id: 'retro', name: 'RETRO 8-BIT', color: '#FFD700', active: false },
    { id: 'nature', name: 'ZEN NATURE', color: '#32CD32', active: false },
    { id: 'candy', name: 'SUGAR RUSH', color: '#FF69B4', active: false },
];

export default function ThemesScreen() {
  const router = useRouter();

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      
      <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
              <Ionicons name="arrow-back" size={24} color="#fff" />
          </TouchableOpacity>
          <Text style={styles.title}>THÈMES</Text>
          <View style={{ width: 40 }} /> 
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
          {THEMES.map((theme) => (
              <TouchableOpacity 
                key={theme.id} 
                style={[styles.card, theme.active && styles.activeCard, { borderColor: theme.color }]}
                disabled={!theme.active}
              >
                  <View style={[styles.preview, { backgroundColor: theme.color }]} />
                  <View style={styles.info}>
                      <Text style={[styles.themeName, { color: theme.color }]}>{theme.name}</Text>
                      <Text style={styles.status}>{theme.active ? 'ACTIF' : 'BIENTÔT'}</Text>
                  </View>
                  {theme.active && <Ionicons name="checkmark-circle" size={24} color={theme.color} />}
              </TouchableOpacity>
          ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#050505',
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
  scrollContent: {
      padding: 20,
      gap: 20,
  },
  card: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: '#111',
      padding: 15,
      borderRadius: 16,
      borderWidth: 1,
      opacity: 0.5,
  },
  activeCard: {
      opacity: 1,
      backgroundColor: 'rgba(255,255,255,0.05)',
  },
  preview: {
      width: 50,
      height: 50,
      borderRadius: 10,
      marginRight: 15,
  },
  info: {
      flex: 1,
  },
  themeName: {
      fontSize: 18,
      fontWeight: 'bold',
      marginBottom: 4,
  },
  status: {
      color: '#666',
      fontSize: 12,
      fontWeight: '600',
  }
});
