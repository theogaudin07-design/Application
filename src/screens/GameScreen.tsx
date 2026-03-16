/**
 * Hub des jeux - Blocs thématiques
 * Acides Aminés | Tableau Périodique | Glucides | Acides Gras
 */
import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Platform,
} from 'react-native';
import { useTheme } from '../contexts/ThemeContext';
import { GameCard } from '../components/GameCard';
import type { GameTheme } from './ThemeGamesScreen';

const THEME_BLOCKS: { theme?: GameTheme; id?: string; label: string; icon: string; color: string; desc: string }[] = [
  { id: 'Duel', label: '⚔️ Mode Duel', icon: '⚔️', color: '#EF4444', desc: '2 joueurs, même téléphone !' },
  { id: 'Cellule', label: '🔬 Cellule', icon: '🔬', color: '#06B6D4', desc: 'Organite ↔ fonction' },
  { id: 'Ordre', label: '📋 Ordre', icon: '📋', color: '#8B5CF6', desc: 'Étapes mitose, glycolyse...' },
  { id: 'Memory', label: '🧠 Memory', icon: '🧠', color: '#F59E0B', desc: 'Paires molécule ↔ nom' },
  { id: 'BlockBlastRevision', label: 'Brain Blast Révision', icon: '🧩', color: '#06B6D4', desc: 'Puzzle de blocs + quiz médecine' },
  { theme: 'aminoAcids', label: 'Acides Aminés', icon: '🧬', color: '#EC4899', desc: 'Jeux, structures, visualiseur' },
  { theme: 'periodic', label: 'Tableau Périodique', icon: '⚛️', color: '#8B5CF6', desc: 'Clic, quiz symbole ↔ nom' },
  { theme: 'glucides', label: 'Glucides', icon: '🍞', color: '#F59E0B', desc: 'Nom → type, Nom → formule' },
  { theme: 'fattyAcids', label: 'Acides Gras', icon: '🫒', color: '#10B981', desc: 'Nom → formule, Nom → type' },
  { id: 'BioConstruction', label: 'Construction Bio', icon: '🏗️', color: '#6366F1', desc: 'Construire AA/AG/Glucides par nom' },
];

export function GameScreen({ navigation }: { navigation?: { navigate: (s: string, p?: object) => void } }) {
  const { theme } = useTheme();
  const styles = createStyles(theme);
  const gameBg = theme.colors.gameBg ?? theme.colors.background;

  const handleBlockPress = (block: (typeof THEME_BLOCKS)[0]) => {
    if (block.id === 'Duel') {
      navigation?.navigate('Duel');
    } else if (block.id === 'Cellule') {
      navigation?.navigate('Cellule');
    } else if (block.id === 'Ordre') {
      navigation?.navigate('Ordre');
    } else if (block.id === 'Memory') {
      navigation?.navigate('Memory');
    } else if (block.id === 'BlockBlastRevision') {
      navigation?.navigate('BlockBlastRevision');
    } else if (block.id === 'BioConstruction') {
      navigation?.navigate('BioConstruction');
    } else if (block.theme) {
      navigation?.navigate('ThemeGames', { theme: block.theme });
    }
  };

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: gameBg }]}
      contentContainerStyle={styles.content}
    >
      <View style={styles.header}>
        <Text style={[styles.title, { color: theme.colors.text }]}>🎮 Jeux</Text>
        <Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>
          Choisis un thème pour accéder aux jeux
        </Text>
      </View>

      <View style={styles.blocks}>
        {THEME_BLOCKS.map((block) => (
          <TouchableOpacity
            key={block.theme ?? block.id}
            activeOpacity={0.8}
            onPress={() => handleBlockPress(block)}
          >
            <GameCard
              style={[
                styles.block,
                { borderLeftWidth: 8, borderLeftColor: block.color },
                Platform.OS === 'ios'
                  ? {
                      shadowColor: block.color,
                      shadowOffset: { width: 0, height: 6 },
                      shadowOpacity: 0.35,
                      shadowRadius: 10,
                    }
                  : { elevation: 10 },
              ]}
            >
              <View style={styles.blockInner}>
                <View style={[styles.blockIconWrap, { backgroundColor: block.color + '25' }]}>
                  <Text style={styles.blockIcon}>{block.icon}</Text>
                </View>
                <View style={styles.blockText}>
                  <Text style={[styles.blockTitle, { color: theme.colors.text }]}>{block.label}</Text>
                  <Text style={[styles.blockDesc, { color: theme.colors.textSecondary }]}>{block.desc}</Text>
                </View>
                <Text style={[styles.arrow, { color: block.color }]}>▶</Text>
              </View>
            </GameCard>
          </TouchableOpacity>
        ))}
      </View>
    </ScrollView>
  );
}

function createStyles(theme: { colors: Record<string, string>; fontFamily?: { bold: string; regular: string } }) {
  const font = theme.fontFamily;
  return StyleSheet.create({
    container: { flex: 1 },
    content: { padding: 24, paddingBottom: 48 },
    header: { marginBottom: 28 },
    title: { fontSize: 26, fontFamily: font?.bold, letterSpacing: -0.3 },
    subtitle: { fontSize: 16, fontFamily: font?.regular, marginTop: 4 },
    blocks: { gap: 16 },
    block: { marginBottom: 16 },
    blockInner: { flexDirection: 'row', alignItems: 'center' },
    blockIconWrap: {
      width: 56,
      height: 56,
      borderRadius: 16,
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: 18,
    },
    blockIcon: { fontSize: 32 },
    blockText: { flex: 1 },
    blockTitle: { fontSize: 20, fontFamily: font?.bold },
    blockDesc: { fontSize: 14, marginTop: 4 },
    arrow: { fontSize: 22, fontFamily: font?.bold },
  });
}
