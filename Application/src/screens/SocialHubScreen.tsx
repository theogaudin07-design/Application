import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput } from 'react-native';
import { useTheme } from '../contexts/ThemeContext';
import { useUserPreferences } from '../contexts/UserPreferencesContext';
import { useGamification } from '../contexts/GamificationContext';
import { addSocialPost, loadSocialHubData, setSelectedCampus, toggleLike, type SocialPost } from '../services/socialStorage';
import { getLeaderboardWithRank, type LeaderboardEntry } from '../services/xpLeaderboardStorage';
import { useTranslation } from '../hooks/useTranslation';

const CAMPUS_KEYS = ['Médecine Paris', 'Lyon Santé', 'Marseille PASS', 'Lille LAS', 'Fac libre'] as const;
function getCampusLabel(campus: string, t: { social: { campusParis: string; campusLyon: string; campusMarseille: string; campusLille: string; campusFree: string } }) {
  const map: Record<string, string> = {
    'Médecine Paris': t.social.campusParis,
    'Lyon Santé': t.social.campusLyon,
    'Marseille PASS': t.social.campusMarseille,
    'Lille LAS': t.social.campusLille,
    'Fac libre': t.social.campusFree,
  };
  return map[campus] ?? campus;
}

export function SocialHubScreen({ navigation }: { navigation?: { navigate: (name: string, params?: object) => void } }) {
  const { theme } = useTheme();
  const { preferences } = useUserPreferences();
  const { totalXp } = useGamification();
  const { t, locale } = useTranslation();
  const lang = locale;
  const styles = createStyles(theme);

  const [campus, setCampus] = useState<string>('Fac libre');
  const [posts, setPosts] = useState<SocialPost[]>([]);
  const [content, setContent] = useState('');
  const [isQuestion, setIsQuestion] = useState(true);
  const [leaderboard, setLeaderboard] = useState<{ entries: LeaderboardEntry[]; userRank: number } | null>(null);

  const refresh = useCallback(async () => {
    const data = await loadSocialHubData();
    const nextCampus = data.selectedCampus ?? 'Fac libre';
    setCampus(nextCampus);
    setPosts(data.posts);
    const lb = await getLeaderboardWithRank(nextCampus, totalXp, t.social.you, lang);
    setLeaderboard(lb);
  }, [totalXp, t.social.you, lang]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  useEffect(() => {
    getLeaderboardWithRank(campus, totalXp, t.social.you, lang).then(setLeaderboard);
  }, [campus, totalXp, t.social.you, lang]);

  const filtered = useMemo(() => posts.filter((p) => p.campus === campus), [posts, campus]);

  const publish = async () => {
    if (!content.trim()) return;
    await addSocialPost({
      author: `${preferences.schoolLevel.toUpperCase()}`,
      campus,
      content: content.trim(),
      isQuestion,
    });
    setContent('');
    await refresh();
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.colors.background }]} contentContainerStyle={styles.content}>
      <Text style={[styles.title, { color: theme.colors.text }]}>{t.social.title}</Text>
      <Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>
        {t.social.subtitle}
      </Text>

      {leaderboard && (
        <View style={[styles.rankingCard, { backgroundColor: theme.colors.surface }]}>
          <Text style={[styles.rankingTitle, { color: theme.colors.text }]}>{t.social.xpRanking}</Text>
          <Text style={[styles.rankingSub, { color: theme.colors.textSecondary }]}>{t.social.xpRankingSub}</Text>
          <View style={[styles.rankBadge, { backgroundColor: theme.colors.primary + '20', borderColor: theme.colors.primary }]}>
            <Text style={[styles.rankLabel, { color: theme.colors.primary }]}>{t.social.yourRank}</Text>
            <Text style={[styles.rankValue, { color: theme.colors.text }]}>#{leaderboard.userRank} • {totalXp.toLocaleString()} {t.social.xp}</Text>
          </View>
          <View style={styles.rankList}>
            {leaderboard.entries.slice(0, 5).map((e, i) => (
              <View key={e.id} style={[styles.rankRow, e.isCurrentUser && { backgroundColor: theme.colors.primary + '15' }]}>
                <Text style={[styles.rankNum, { color: e.rank && e.rank <= 3 ? '#FFD700' : theme.colors.textSecondary }]}>#{e.rank ?? i + 1}</Text>
                <Text style={[styles.rankName, { color: theme.colors.text, fontWeight: e.isCurrentUser ? '700' : '400' }]}>{e.displayName}</Text>
                <Text style={[styles.rankXp, { color: theme.colors.text }]}>{e.xp.toLocaleString()}</Text>
              </View>
            ))}
          </View>
        </View>
      )}

      <View style={styles.campusRow}>
        {CAMPUS_KEYS.map((c) => (
          <TouchableOpacity
            key={c}
            style={[styles.campusChip, { backgroundColor: theme.colors.surface }, campus === c && { backgroundColor: theme.colors.primary + '20', borderColor: theme.colors.primary, borderWidth: 1 }]}
            onPress={async () => {
              setCampus(c);
              await setSelectedCampus(c);
            }}
          >
            <Text style={{ color: campus === c ? theme.colors.primary : theme.colors.text }}>{getCampusLabel(c, t)}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={[styles.card, { backgroundColor: theme.colors.surface }]}>
        <TextInput
          value={content}
          onChangeText={setContent}
          multiline
          placeholder={t.social.placeholder}
          placeholderTextColor={theme.colors.textMuted}
          style={[styles.input, { color: theme.colors.text, borderColor: theme.colors.border }]}
        />
        <View style={styles.composeActions}>
          <TouchableOpacity style={[styles.modeBtn, isQuestion && { backgroundColor: theme.colors.primary + '20' }]} onPress={() => setIsQuestion(true)}>
            <Text style={{ color: isQuestion ? theme.colors.primary : theme.colors.textSecondary }}>{t.social.question}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.modeBtn, !isQuestion && { backgroundColor: theme.colors.primary + '20' }]} onPress={() => setIsQuestion(false)}>
            <Text style={{ color: !isQuestion ? theme.colors.primary : theme.colors.textSecondary }}>{t.social.tip}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.publishBtn, { backgroundColor: theme.colors.primary }]} onPress={publish}>
            <Text style={{ color: theme.colors.buttonText, fontWeight: '700' }}>{t.social.publish}</Text>
          </TouchableOpacity>
        </View>
      </View>

      <TouchableOpacity
        style={[styles.duelBtn, { backgroundColor: theme.colors.secondary ?? theme.colors.primary }]}
        onPress={() => navigation?.navigate('Jeux', { screen: 'Duel' })}
      >
        <Text style={{ color: '#fff', fontWeight: '800' }}>⚔️ {t.social.duelBtn}</Text>
      </TouchableOpacity>

      <View style={{ gap: 10 }}>
        {filtered.map((p) => (
          <View key={p.id} style={[styles.post, { backgroundColor: theme.colors.surface }]}>
            <Text style={[styles.postMeta, { color: theme.colors.textSecondary }]}>
              {p.author} • {new Date(p.createdAt).toLocaleDateString(preferences.language === 'fr' ? 'fr-FR' : preferences.language === 'es' ? 'es-ES' : 'en-US')} • {p.isQuestion ? `❓ ${t.social.question}` : `💡 ${t.social.tip}`}
            </Text>
            <Text style={[styles.postContent, { color: theme.colors.text }]}>{p.content}</Text>
            <TouchableOpacity onPress={async () => { await toggleLike(p.id); refresh(); }}>
              <Text style={{ color: theme.colors.primary }}>👍 {p.likes}</Text>
            </TouchableOpacity>
          </View>
        ))}
        {filtered.length === 0 && <Text style={{ color: theme.colors.textSecondary }}>{t.social.noPosts}</Text>}
      </View>
    </ScrollView>
  );
}

function createStyles(theme: { colors: Record<string, string> }) {
  return StyleSheet.create({
    container: { flex: 1 },
    content: { padding: 24, paddingBottom: 48 },
    title: { fontSize: 24, fontWeight: '700' },
    subtitle: { marginTop: 6, marginBottom: 14 },
    rankingCard: { borderRadius: 16, padding: 16, marginBottom: 16 },
    rankingTitle: { fontSize: 18, fontWeight: '700' },
    rankingSub: { fontSize: 13, marginTop: 4, marginBottom: 12 },
    rankBadge: { borderRadius: 12, padding: 12, borderWidth: 1, marginBottom: 12 },
    rankLabel: { fontSize: 12, fontWeight: '600' },
    rankValue: { fontSize: 16, fontWeight: '700', marginTop: 4 },
    rankList: { gap: 6 },
    rankRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8, paddingHorizontal: 10, borderRadius: 8 },
    rankNum: { width: 36, fontSize: 13, fontWeight: '700' },
    rankName: { flex: 1, fontSize: 14 },
    rankXp: { fontSize: 14, fontWeight: '600' },
    campusRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 12 },
    campusChip: { borderRadius: 999, paddingHorizontal: 12, paddingVertical: 8 },
    card: { borderRadius: 14, padding: 12, marginBottom: 12 },
    input: { minHeight: 88, borderWidth: 1, borderRadius: 10, padding: 10, textAlignVertical: 'top' },
    composeActions: { flexDirection: 'row', alignItems: 'center', marginTop: 10, gap: 8 },
    modeBtn: { paddingHorizontal: 10, paddingVertical: 8, borderRadius: 8, backgroundColor: theme.colors.background },
    publishBtn: { marginLeft: 'auto', borderRadius: 8, paddingHorizontal: 12, paddingVertical: 10 },
    duelBtn: { borderRadius: 12, padding: 14, alignItems: 'center', marginBottom: 12 },
    post: { borderRadius: 12, padding: 12 },
    postMeta: { fontSize: 12 },
    postContent: { marginTop: 6, marginBottom: 8, fontSize: 15 },
  });
}
