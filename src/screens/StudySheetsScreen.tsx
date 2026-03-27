/**
 * Fiches de synthèse - Résumés par chapitre, exportables
 */
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Platform,
  Share,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../contexts/ThemeContext';
import { EmptyState } from '../components/EmptyState';
import { getStudySheetsForLevel, type StudySheet } from '../data/studySheets';

export function StudySheetsScreen() {
  const { theme } = useTheme();
  const sheets = getStudySheetsForLevel('medecine'); // Tout visible
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const styles = createStyles(theme);

  const handleShare = async (sheet: StudySheet) => {
    try {
      const text = `${sheet.title}\n\n${sheet.content.replace(/\|/g, ' ').replace(/#/g, '')}`;
      await Share.share({
        message: text,
        title: sheet.title,
      });
    } catch {
      Alert.alert('Partage', 'Impossible de partager pour le moment.');
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]} edges={['top']}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Text style={[styles.title, { color: theme.colors.text }]}>📋 Fiches de synthèse</Text>
          <Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>
            Résumés par chapitre • Partage et export
          </Text>
        </View>

        <View style={styles.sheetsList}>
          {sheets.map((sheet) => (
            <View
              key={sheet.id}
              style={[styles.sheetCard, { backgroundColor: theme.colors.surface }]}
            >
              <TouchableOpacity
                onPress={() => setExpandedId(expandedId === sheet.id ? null : sheet.id)}
                style={styles.sheetHeader}
              >
                <View style={styles.sheetHeaderLeft}>
                  <Text style={[styles.sheetChapter, { color: theme.colors.primary }]}>
                    {sheet.chapter}
                  </Text>
                  <Text style={[styles.sheetTitle, { color: theme.colors.text }]}>
                    {sheet.title}
                  </Text>
                </View>
                <Text style={[styles.expandIcon, { color: theme.colors.textSecondary }]}>
                  {expandedId === sheet.id ? '▼' : '▶'}
                </Text>
              </TouchableOpacity>

              {expandedId === sheet.id && (
                <View style={[styles.sheetBody, { backgroundColor: theme.colors.background }]}>
                  <Text style={[styles.sheetContent, { color: theme.colors.text }]}>
                    {sheet.content}
                  </Text>
                  <TouchableOpacity
                    style={[styles.shareBtn, { backgroundColor: theme.colors.primary + '20' }]}
                    onPress={() => handleShare(sheet)}
                  >
                    <Text style={[styles.shareBtnText, { color: theme.colors.primary }]}>
                      📤 Partager / Exporter
                    </Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
          ))}
        </View>

        {sheets.length === 0 && (
          <EmptyState
            icon="📚"
            title="Aucune fiche pour ton niveau"
            hint="Change de niveau dans Profil pour voir plus de contenu"
          />
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function createStyles(theme: { colors: Record<string, string> }) {
  return StyleSheet.create({
    container: { flex: 1 },
    scroll: { flex: 1 },
    content: { padding: 24, paddingBottom: 48 },
    header: { marginBottom: 24 },
    title: { fontSize: 24, fontWeight: '700' },
    subtitle: { fontSize: 15, marginTop: 6 },
    sheetsList: { gap: 12 },
    sheetCard: {
      borderRadius: 16,
      overflow: 'hidden',
      ...Platform.select({ ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 8 }, android: { elevation: 4 } }),
    },
    sheetHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: 20,
    },
    sheetHeaderLeft: { flex: 1 },
    sheetChapter: { fontSize: 12, fontWeight: '600', marginBottom: 4 },
    sheetTitle: { fontSize: 17, fontWeight: '700' },
    expandIcon: { fontSize: 14, marginLeft: 12 },
    sheetBody: { padding: 20, paddingTop: 0 },
    sheetContent: {
      fontSize: 15,
      lineHeight: 24,
    },
    shareBtn: {
      marginTop: 20,
      padding: 14,
      borderRadius: 12,
      alignItems: 'center',
    },
    shareBtnText: { fontSize: 15, fontWeight: '600' },
  });
}
