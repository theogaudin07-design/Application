/**
 * Classroom - Modules type Skool
 * Dossiers contenant plusieurs vidéos + résumé éditable sous chaque vidéo
 */
import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Platform,
  TextInput,
} from 'react-native';
import { useTheme } from '../contexts/ThemeContext';
import { useUserPreferences } from '../contexts/UserPreferencesContext';
import { COURSE_FOLDERS, getLessonDefaultSummary, type CourseFolder, type CourseLesson } from '../data/courseModules';
import { useTranslation } from '../hooks/useTranslation';
import { VideoPlayerModal } from '../components/VideoPlayerModal';
import { getLessonSummary, saveLessonSummary } from '../services/lessonSummaryStorage';
import { typography } from '../theme/typography';

export function ClassroomScreen() {
  const { theme } = useTheme();
  const { t, locale } = useTranslation();
  const lang = locale;
  const styles = createStyles(theme);
  const [expandedFolderId, setExpandedFolderId] = useState<string | null>(null);
  const [expandedLessonId, setExpandedLessonId] = useState<string | null>(null);
  const [playingLesson, setPlayingLesson] = useState<{ lesson: CourseLesson; folder: CourseFolder } | null>(null);

  const sortedFolders = [...COURSE_FOLDERS].sort((a, b) => a.order - b.order);

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: theme.colors.background }]}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <Text style={[styles.title, { color: theme.colors.text }]}>📺 {t.classroom.title}</Text>
        <Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>
          {t.classroom.subtitle}
        </Text>
      </View>

      <View style={styles.foldersList}>
        {sortedFolders.map((folder) => (
          <FolderCard
            key={folder.id}
            folder={folder}
            isExpanded={expandedFolderId === folder.id}
            expandedLessonId={expandedLessonId}
            onToggleFolder={() => setExpandedFolderId((id) => (id === folder.id ? null : folder.id))}
            onToggleLesson={(lessonId) => setExpandedLessonId((id) => (id === lessonId ? null : lessonId))}
            onPlayVideo={(lesson) => setPlayingLesson({ lesson, folder })}
            theme={theme}
            lang={lang}
            t={t}
          />
        ))}
      </View>

      {playingLesson && (
        <VideoPlayerModal
          visible={!!playingLesson}
          source={playingLesson.lesson.videoSource}
          title={playingLesson.lesson.title}
          onClose={() => setPlayingLesson(null)}
          theme={theme}
        />
      )}

      {sortedFolders.length === 0 && (
        <View style={[styles.empty, { backgroundColor: theme.colors.surface }]}>
          <Text style={styles.emptyIcon}>📚</Text>
          <Text style={[styles.emptyText, { color: theme.colors.text }]}>Aucun dossier pour l'instant</Text>
          <Text style={[styles.emptyHint, { color: theme.colors.textSecondary }]}>
            Les cours seront ajoutés prochainement
          </Text>
        </View>
      )}
    </ScrollView>
  );
}

interface FolderCardProps {
  folder: CourseFolder;
  isExpanded: boolean;
  expandedLessonId: string | null;
  onToggleFolder: () => void;
  onToggleLesson: (lessonId: string) => void;
  onPlayVideo: (lesson: CourseLesson) => void;
  theme: ReturnType<typeof useTheme>['theme'];
  lang: 'fr' | 'en' | 'es';
  t: import('../i18n/translations').TranslationKeys;
}

function FolderCard({ folder, isExpanded, expandedLessonId, onToggleFolder, onToggleLesson, onPlayVideo, theme, lang, t }: FolderCardProps) {
  const styles = createStyles(theme);
  const sortedLessons = [...folder.lessons].sort((a, b) => a.order - b.order);

  return (
    <View style={[styles.folderCard, { backgroundColor: theme.colors.surface }]}>
      <TouchableOpacity activeOpacity={0.8} onPress={onToggleFolder} style={styles.folderHeader}>
        <Text style={styles.folderIcon}>{folder.icon}</Text>
        <View style={styles.folderInfo}>
          <Text style={[styles.folderTitle, { color: theme.colors.text }]}>
            {t.folders?.[folder.id as keyof typeof t.folders] ?? folder.title}
          </Text>
          {folder.description && (
            <Text style={[styles.folderDesc, { color: theme.colors.textSecondary }]}>
              {t.folders?.[`${folder.id}Desc` as keyof typeof t.folders] ?? folder.description}
            </Text>
          )}
          <Text style={[styles.lessonCount, { color: theme.colors.textMuted }]}>
            {folder.lessons.length} {folder.lessons.length > 1 ? t.classroom.videosPlural : t.classroom.videos}
          </Text>
        </View>
        <Text style={[styles.expandIcon, { color: theme.colors.primary }]}>{isExpanded ? '▼' : '▶'}</Text>
      </TouchableOpacity>

      {isExpanded && (
        <View style={[styles.lessonsList, { borderTopColor: theme.colors.border }]}>
          {sortedLessons.map((lesson) => (
            <LessonItem
              key={lesson.id}
              lesson={lesson}
              isExpanded={expandedLessonId === lesson.id}
              onToggle={() => onToggleLesson(lesson.id)}
              onPlay={() => onPlayVideo(lesson)}
              theme={theme}
              lang={lang}
              t={t}
            />
          ))}
        </View>
      )}
    </View>
  );
}

interface LessonItemProps {
  lesson: CourseLesson;
  isExpanded: boolean;
  onToggle: () => void;
  onPlay: () => void;
  theme: ReturnType<typeof useTheme>['theme'];
  lang: 'fr' | 'en' | 'es';
  t: import('../i18n/translations').TranslationKeys;
}

function LessonItem({ lesson, isExpanded, onToggle, onPlay, theme, lang, t }: LessonItemProps) {
  const styles = createStyles(theme);
  const defaultSummary = getLessonDefaultSummary(lesson, lang);
  const [customSummary, setCustomSummary] = useState<string | null>(null);
  const [editingSummary, setEditingSummary] = useState(defaultSummary);

  useEffect(() => {
    getLessonSummary(lesson.id).then((s) => {
      if (s) {
        setCustomSummary(s);
        setEditingSummary(s);
      } else {
        setEditingSummary(getLessonDefaultSummary(lesson, lang));
      }
    });
  }, [lesson.id, lang, lesson]);

  const handleSaveSummary = useCallback(async () => {
    await saveLessonSummary(lesson.id, editingSummary);
    setCustomSummary(editingSummary);
  }, [lesson.id, editingSummary]);

  const displaySummary = customSummary ?? defaultSummary;

  return (
    <View style={[styles.lessonItem, { backgroundColor: theme.colors.background }]}>
      <TouchableOpacity activeOpacity={0.9} onPress={onPlay} style={styles.videoArea}>
        <View style={[styles.playButton, { backgroundColor: theme.colors.primary }]}>
          <Text style={styles.playIcon}>▶</Text>
        </View>
        {lesson.duration && (
          <View style={[styles.durationBadge, { backgroundColor: 'rgba(0,0,0,0.6)' }]}>
            <Text style={styles.durationText}>{lesson.duration}</Text>
          </View>
        )}
        <Text style={[styles.lessonTitle, { color: theme.colors.text }]}>{lesson.title}</Text>
      </TouchableOpacity>

      <TouchableOpacity activeOpacity={0.8} onPress={onToggle} style={styles.summaryToggle}>
        <Text style={[styles.summaryToggleText, { color: theme.colors.textSecondary }]}>
          {isExpanded ? `▼ ${t.classroom.hideSummary}` : `✏️ ${t.classroom.viewWriteSummary}`}
        </Text>
      </TouchableOpacity>

      {isExpanded && (
        <View style={[styles.summaryBox, { backgroundColor: theme.colors.surface }]}>
          <Text style={[styles.summaryLabel, { color: theme.colors.textSecondary }]}>{t.classroom.summaryLabel}</Text>
          <TextInput
            style={[styles.summaryInput, { color: theme.colors.text, borderColor: theme.colors.border }]}
            value={editingSummary}
            onChangeText={setEditingSummary}
            placeholder={t.classroom.summaryPlaceholder}
            placeholderTextColor={theme.colors.textMuted}
            multiline
            numberOfLines={4}
          />
          <TouchableOpacity
            style={[styles.saveBtn, { backgroundColor: theme.colors.primary }]}
            onPress={handleSaveSummary}
          >
            <Text style={[styles.saveBtnText, { color: theme.colors.buttonText }]}>{t.classroom.saveSummary}</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

function createStyles(theme: { colors: Record<string, string>; fontFamily?: { regular: string; semiBold: string; bold: string } }) {
  const f = theme.fontFamily;
  return StyleSheet.create({
    container: { flex: 1 },
    content: { padding: 24, paddingBottom: 48 },
    header: { marginBottom: 28 },
    title: { fontSize: 26, fontFamily: f?.bold },
    subtitle: { fontSize: 15, fontFamily: f?.regular, marginTop: 6 },
    foldersList: { gap: 16 },
    folderCard: {
      borderRadius: 20,
      overflow: 'hidden',
      marginBottom: 16,
      ...Platform.select({
        ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.08, shadowRadius: 12 },
        android: { elevation: 6 },
      }),
    },
    folderHeader: { flexDirection: 'row', alignItems: 'center', padding: 20 },
    folderIcon: { fontSize: 36, marginRight: 16 },
    folderInfo: { flex: 1 },
    folderTitle: { fontSize: 18, fontFamily: f?.bold },
    folderDesc: { fontSize: 14, fontFamily: f?.regular, marginTop: 4 },
    lessonCount: { fontSize: 12, fontFamily: f?.regular, marginTop: 4 },
    expandIcon: { fontSize: 18, fontFamily: f?.bold },
    lessonsList: { borderTopWidth: 1, padding: 16 },
    lessonItem: {
      borderRadius: 14,
      overflow: 'hidden',
      marginBottom: 12,
    },
    videoArea: {
      height: 140,
      justifyContent: 'center',
      alignItems: 'center',
    },
    playButton: {
      width: 56,
      height: 56,
      borderRadius: 28,
      justifyContent: 'center',
      alignItems: 'center',
    },
    playIcon: { fontSize: 24, color: theme.colors.buttonText },
    durationBadge: {
      position: 'absolute',
      bottom: 12,
      right: 12,
      paddingHorizontal: 8,
      paddingVertical: 4,
      borderRadius: 6,
    },
    durationText: { fontSize: 11, color: '#fff', fontFamily: typography.fontFamily.semiBold },
    lessonTitle: { fontSize: 15, fontFamily: f?.semiBold, marginTop: 8, paddingHorizontal: 16 },
    summaryToggle: { padding: 12, paddingHorizontal: 16 },
    summaryToggleText: { fontSize: 14, fontFamily: f?.semiBold },
    summaryBox: { padding: 16, margin: 16, marginTop: 0, borderRadius: 12 },
    summaryLabel: { fontSize: 12, fontFamily: f?.semiBold, marginBottom: 8 },
    summaryInput: {
      borderWidth: 1,
      borderRadius: 12,
      padding: 14,
      fontSize: 15,
      minHeight: 100,
      textAlignVertical: 'top',
    },
    saveBtn: { paddingVertical: 12, borderRadius: 12, alignItems: 'center', marginTop: 12 },
    saveBtnText: { fontSize: 15, fontFamily: f?.semiBold },
    empty: { padding: 48, borderRadius: 20, alignItems: 'center' },
    emptyIcon: { fontSize: 48, marginBottom: 16 },
    emptyText: { fontSize: 18, fontFamily: f?.semiBold },
    emptyHint: { fontSize: 14, fontFamily: f?.regular, marginTop: 8 },
  });
}
