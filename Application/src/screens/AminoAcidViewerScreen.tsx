/**
 * Liste des acides aminés avec visualiseur (développée, semi-dév, 3D)
 */
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Modal,
  Pressable,
} from 'react-native';
import { useTheme } from '../contexts/ThemeContext';
import { GameCard } from '../components/GameCard';
import { CloseButton } from '../components/CloseButton';
import { AminoAcidViewer } from '../components/AminoAcidViewer';
import { AMINO_ACID_STRUCTURES } from '../data/aminoAcidStructures';

export function AminoAcidViewerScreen() {
  const { theme } = useTheme();
  const styles = createStyles(theme);
  const gameBg = theme.colors.gameBg ?? theme.colors.background;
  const [selected, setSelected] = useState<(typeof AMINO_ACID_STRUCTURES)[0] | null>(null);

  return (
    <ScrollView style={[styles.container, { backgroundColor: gameBg }]} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: theme.colors.text }]}>Structures des Acides Aminés</Text>
        <Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>
          Touche un acide aminé pour voir sa structure (semi-dév, développée, 3D)
        </Text>
      </View>

      <View style={styles.grid}>
        {AMINO_ACID_STRUCTURES.map((aa) => (
          <TouchableOpacity
            key={aa.code3}
            activeOpacity={0.8}
            onPress={() => setSelected(aa)}
          >
            <GameCard
              style={[styles.card, { borderLeftWidth: 4, borderLeftColor: aa.rColor }]}
            >
              <Text style={[styles.code, { color: theme.colors.primary }]}>{aa.code3}</Text>
              <Text style={[styles.name, { color: theme.colors.text }]}>{aa.name}</Text>
              <Text style={[styles.rShort, { color: theme.colors.textSecondary }]}>
                R = {aa.rGroup}
              </Text>
            </GameCard>
          </TouchableOpacity>
        ))}
      </View>

      <Modal
        visible={!!selected}
        animationType="slide"
        transparent
        onRequestClose={() => setSelected(null)}
      >
        <Pressable style={styles.modalOverlay} onPress={() => setSelected(null)}>
          <Pressable style={[styles.modalContent, { backgroundColor: theme.colors.surface }]} onPress={(e) => e.stopPropagation()}>
            {selected && (
              <>
                <View style={[styles.modalHeader, { paddingTop: 20 }]}>
                  <Text style={[styles.modalTitle, { color: theme.colors.text }]} numberOfLines={1}>
                    {selected.name} ({selected.code3})
                  </Text>
                  <CloseButton onPress={() => setSelected(null)} color={theme.colors.primary} />
                </View>
                <AminoAcidViewer aminoAcid={selected} />
              </>
            )}
          </Pressable>
        </Pressable>
      </Modal>
    </ScrollView>
  );
}

function createStyles(theme: { colors: Record<string, string> }) {
  return StyleSheet.create({
    container: { flex: 1 },
    content: { padding: 24, paddingBottom: 48 },
    header: { marginBottom: 24 },
    title: { fontSize: 24, fontWeight: '700' },
    subtitle: { fontSize: 14, marginTop: 8 },
    grid: { gap: 12 },
    card: { marginBottom: 12 },
    code: { fontSize: 18, fontWeight: '700' },
    name: { fontSize: 16, marginTop: 4 },
    rShort: { fontSize: 12, marginTop: 4, fontFamily: 'monospace' },
    modalOverlay: {
      flex: 1,
      backgroundColor: 'rgba(0,0,0,0.5)',
      justifyContent: 'center',
      alignItems: 'center',
      padding: 24,
    },
    modalContent: {
      width: '100%',
      maxWidth: 400,
      borderRadius: 20,
      padding: 20,
      maxHeight: '90%',
    },
    modalHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 16,
      paddingHorizontal: 4,
    },
    modalTitle: { fontSize: 20, fontWeight: '700', flex: 1, marginRight: 12 },
  });
}
