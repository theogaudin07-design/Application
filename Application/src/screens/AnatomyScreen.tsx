/**
 * Anatomie 3D - Guide gamifié par régions
 * Débloquer des régions avec l'XP, découvrir des structures pour gagner de l'XP
 */
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Platform,
} from 'react-native';
import { useTheme } from '../contexts/ThemeContext';
import { useGamification } from '../contexts/GamificationContext';
import { useAnatomyProgress } from '../contexts/AnatomyProgressContext';
import { Anatomy3DScene } from '../components/Anatomy3DScene';
import { ANATOMY_REGIONS, type AnatomyRegion, type AnatomyStructure } from '../data/anatomyRegions';
import { Card } from '../components/Card';
import { hapticSuccess, hapticSelection, hapticLight } from '../utils/haptics';
import { useNavigation } from '@react-navigation/native';

export function AnatomyScreen() {
  const { theme } = useTheme();
  const navigation = useNavigation();
  const { totalXp } = useGamification();
  const {
    isRegionUnlocked,
    isStructureDiscovered,
    discoverStructure,
    discoveredStructureIds,
  } = useAnatomyProgress();

  const [selectedRegion, setSelectedRegion] = useState<AnatomyRegion | null>(null);
  const unlockedRegions = ANATOMY_REGIONS.filter((r) => isRegionUnlocked(r.id)).sort(
    (a, b) => a.order - b.order
  );

  useEffect(() => {
    if (unlockedRegions.length > 0 && !selectedRegion) {
      setSelectedRegion(unlockedRegions[0]);
    }
  }, [unlockedRegions.length]);
  const [selectedStructure, setSelectedStructure] = useState<AnatomyStructure | null>(null);
  const [lastXpGained, setLastXpGained] = useState<number | null>(null);

  const lockedRegions = ANATOMY_REGIONS.filter((r) => !isRegionUnlocked(r.id)).sort(
    (a, b) => a.order - b.order
  );

  const handleDiscover = async (regionId: string, structureId: string) => {
    const xp = await discoverStructure(regionId, structureId);
    if (xp > 0) {
      hapticSuccess();
      setLastXpGained(xp);
      setTimeout(() => setLastXpGained(null), 2000);
    }
  };

  const styles = createStyles(theme);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
      <View style={styles.header}>
        <Text style={styles.title}>Anatomie 3D</Text>
        <Text style={styles.subtitle}>
          Débloque les régions avec ton XP • Clique sur les structures pour les découvrir (+XP)
        </Text>
        <View style={styles.xpBadge}>
          <Text style={styles.xpText}>⭐ {totalXp} XP</Text>
        </View>
      </View>

      {lastXpGained !== null && (
        <View style={styles.xpToast}>
          <Text style={styles.xpToastText}>+{lastXpGained} XP !</Text>
        </View>
      )}

      {selectedRegion ? (
        <>
          <Anatomy3DScene
            region={selectedRegion}
            discoveredIds={discoveredStructureIds.filter((id) =>
              selectedRegion.structures.some((s) => s.id === id)
            )}
            onDiscover={(id) => handleDiscover(selectedRegion.id, id)}
            selectedStructure={selectedStructure}
            onSelectStructure={setSelectedStructure}
          />

          <View style={styles.regionTabs}>
            {unlockedRegions.map((r) => (
              <TouchableOpacity
                key={r.id}
                style={[
                  styles.regionTab,
                  selectedRegion?.id === r.id && styles.regionTabActive,
                ]}
                onPress={() => {
                  hapticSelection();
                  setSelectedRegion(r);
                  setSelectedStructure(null);
                }}
              >
                <Text style={styles.regionTabIcon}>{r.icon}</Text>
                <Text
                  style={[
                    styles.regionTabLabel,
                    selectedRegion?.id === r.id && styles.regionTabLabelActive,
                  ]}
                >
                  {r.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Card style={styles.structuresCard}>
            <Text style={styles.structuresTitle}>Structures de la région</Text>
            {selectedRegion.structures.map((s) => {
              const discovered = isStructureDiscovered(s.id);
              return (
                <View key={s.id}>
                  <TouchableOpacity
                    style={[
                      styles.structureRow,
                      selectedStructure?.id === s.id && styles.structureRowSelected,
                    ]}
                    onPress={() => {
                      hapticSelection();
                      setSelectedStructure(s);
                    }}
                  >
                    <Text style={styles.structureIcon}>{discovered ? '✓' : '○'}</Text>
                    <View style={styles.structureContent}>
                      <Text style={styles.structureLabel}>{s.label}</Text>
                      {selectedStructure?.id === s.id && (
                        <Text style={styles.structureDesc}>{s.description}</Text>
                      )}
                    </View>
                    {discovered && <Text style={styles.structureXp}>+{s.xpReward} XP</Text>}
                  </TouchableOpacity>
                  {selectedStructure?.id === s.id && (
                    <TouchableOpacity
                      style={[styles.askAiBtn, { backgroundColor: theme.colors.primary + '20' }]}
                      onPress={() => {
                        hapticLight();
                        (navigation as any).navigate('MedicalChat', {
                          initialPrompt: `Explique-moi la structure anatomique : ${s.label}. ${s.description}`,
                        });
                      }}
                    >
                      <Text style={[styles.askAiText, { color: theme.colors.primary }]}>🩺 Expliquer avec l'IA</Text>
                    </TouchableOpacity>
                  )}
                </View>
              );
            })}
          </Card>

          {Platform.OS !== 'web' && (
            <Card style={styles.mobileDiscover}>
              <Text style={styles.mobileDiscoverTitle}>Sur mobile</Text>
              <Text style={styles.mobileDiscoverText}>
                Appuie sur une structure ci-dessus pour la découvrir et gagner de l'XP. La vue 3D
                interactive est disponible sur le web.
              </Text>
              {selectedRegion.structures.map((s) => {
                if (isStructureDiscovered(s.id)) return null;
                return (
                  <TouchableOpacity
                    key={s.id}
                    style={styles.mobileDiscoverBtn}
                    onPress={() => handleDiscover(selectedRegion.id, s.id)}
                  >
                    <Text style={styles.mobileDiscoverBtnText}>Découvrir : {s.label}</Text>
                  </TouchableOpacity>
                );
              })}
            </Card>
          )}
        </>
      ) : (
        <Card style={styles.noRegion}>
          <Text style={styles.noRegionText}>
            Choisis une région débloquée pour explorer l'anatomie 3D.
          </Text>
        </Card>
      )}

      <Card style={styles.lockedCard}>
        <Text style={styles.lockedTitle}>🔒 Régions à débloquer</Text>
        {lockedRegions.map((r) => (
          <View key={r.id} style={styles.lockedRow}>
            <Text style={styles.lockedIcon}>{r.icon}</Text>
            <Text style={styles.lockedLabel}>{r.label}</Text>
            <Text style={styles.lockedXp}>{r.xpRequired} XP requis</Text>
          </View>
        ))}
      </Card>
    </ScrollView>
  );
}

function createStyles(theme: { colors: Record<string, string> }) {
  return StyleSheet.create({
    container: { flex: 1 },
    scrollContent: { padding: 20, paddingBottom: 48 },
    header: { marginBottom: 20 },
    title: { fontSize: 24, fontWeight: '700', color: theme.colors.text },
    subtitle: { fontSize: 14, color: theme.colors.textSecondary, marginTop: 8 },
    xpBadge: {
      marginTop: 12,
      alignSelf: 'flex-start',
      backgroundColor: theme.colors.primary + '20',
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 12,
    },
    xpText: { fontSize: 14, fontWeight: '700', color: theme.colors.primary },
    xpToast: {
      position: 'absolute',
      top: 100,
      alignSelf: 'center',
      backgroundColor: '#22c55e',
      paddingHorizontal: 20,
      paddingVertical: 10,
      borderRadius: 12,
      zIndex: 10,
    },
    xpToastText: { color: '#fff', fontWeight: '700', fontSize: 16 },
    regionTabs: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 16 },
    regionTab: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 12,
      paddingVertical: 8,
      borderRadius: 12,
      backgroundColor: theme.colors.surface,
    },
    regionTabActive: { backgroundColor: theme.colors.primary + '30' },
    regionTabIcon: { fontSize: 18, marginRight: 6 },
    regionTabLabel: { fontSize: 14, color: theme.colors.text },
    regionTabLabelActive: { fontWeight: '700', color: theme.colors.primary },
    structuresCard: { marginTop: 20 },
    structuresTitle: { fontSize: 16, fontWeight: '700', color: theme.colors.text, marginBottom: 12 },
    structureRow: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 10,
      borderBottomWidth: 1,
      borderBottomColor: theme.colors.border,
    },
    structureRowSelected: { backgroundColor: theme.colors.primary + '15' },
    structureIcon: { fontSize: 18, marginRight: 12, color: theme.colors.primary },
    structureContent: { flex: 1 },
    structureLabel: { fontSize: 16, fontWeight: '600', color: theme.colors.text },
    structureDesc: { fontSize: 13, color: theme.colors.textSecondary, marginTop: 4 },
    structureXp: { fontSize: 12, color: theme.colors.primary, fontWeight: '600' },
    askAiBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: 8,
      paddingHorizontal: 12,
      borderRadius: 10,
      marginTop: 8,
      marginBottom: 8,
    },
    askAiText: { fontSize: 13, fontWeight: '600' },
    mobileDiscover: { marginTop: 16 },
    mobileDiscoverTitle: { fontSize: 16, fontWeight: '700', color: theme.colors.text, marginBottom: 8 },
    mobileDiscoverText: { fontSize: 14, color: theme.colors.textSecondary, marginBottom: 12 },
    mobileDiscoverBtn: {
      backgroundColor: theme.colors.primary + '20',
      paddingVertical: 10,
      paddingHorizontal: 16,
      borderRadius: 10,
      marginTop: 8,
    },
    mobileDiscoverBtnText: { fontSize: 14, fontWeight: '600', color: theme.colors.primary },
    noRegion: { marginTop: 20 },
    noRegionText: { fontSize: 16, color: theme.colors.textSecondary },
    lockedCard: { marginTop: 24 },
    lockedTitle: { fontSize: 16, fontWeight: '700', color: theme.colors.text, marginBottom: 12 },
    lockedRow: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 8,
    },
    lockedIcon: { fontSize: 20, marginRight: 12 },
    lockedLabel: { flex: 1, fontSize: 15, color: theme.colors.textSecondary },
    lockedXp: { fontSize: 13, color: theme.colors.textSecondary },
  });
}
