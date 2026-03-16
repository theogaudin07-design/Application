/**
 * Onboarding après connexion : langue, pays, niveau scolaire
 * Les onglets affichés dépendent du niveau choisi
 */
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../contexts/ThemeContext';
import { useUserPreferences } from '../contexts/UserPreferencesContext';
import {
  LANGUAGES,
  COUNTRIES,
  getLevelsForCountry,
} from '../data/onboardingData';
import { setupNotifications } from '../services/notificationService';

type Step = 'welcome' | 'features' | 'language' | 'country' | 'level' | 'notifications';

const REVIEW_HOURS = [8, 9, 12, 18, 20];

export function OnboardingScreen() {
  const { theme } = useTheme();
  const { completeOnboarding } = useUserPreferences();
  const [step, setStep] = useState<Step>('welcome');
  const [language, setLanguage] = useState('');
  const [country, setCountry] = useState('');
  const [schoolLevel, setSchoolLevel] = useState('');
  const [reviewHour, setReviewHour] = useState(9);
  const [notificationsEnabled, setNotificationsEnabled] = useState(false);

  const styles = createStyles(theme);

  const levels = country ? getLevelsForCountry(country) : [];

  const handleWelcomeNext = () => setStep('features');
  const handleFeaturesNext = () => setStep('language');

  const handleLanguageSelect = (code: string) => {
    setLanguage(code);
    setStep('country');
  };

  const handleCountrySelect = (code: string) => {
    setCountry(code);
    setSchoolLevel('');
    setStep('level');
  };

  const handleLevelSelect = (id: string) => {
    setSchoolLevel(id);
  };

  const handleLevelNext = () => setStep('notifications');

  const handleEnableNotifications = async () => {
    const ok = await setupNotifications();
    setNotificationsEnabled(ok);
  };

  const handleFinish = async () => {
    if (!language || !country || !schoolLevel) return;
    await completeOnboarding({ language, country, schoolLevel, preferredReviewHour: reviewHour });
  };

  const canFinish = language && country && schoolLevel;

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]} edges={['top']}>
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <Text style={[styles.title, { color: theme.colors.text }]}>
          {step === 'welcome' && '👋 Bienvenue !'}
          {step === 'features' && '✨ Ce qui t\'attend'}
          {step === 'language' && '🌍 Choisis ta langue'}
          {step === 'country' && '📍 Choisis ton pays'}
          {step === 'level' && '📚 Choisis ton niveau'}
          {step === 'notifications' && '🔔 Rappels'}
        </Text>
        <Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>
          {step === 'welcome' && 'Flashcards, créature, chatbot IA — tout pour réviser efficacement'}
          {step === 'features' && '3 piliers pour garder ta motivation'}
          {step === 'language' && 'L\'app s\'adaptera à ta langue'}
          {step === 'country' && 'Pour afficher les bons niveaux scolaires'}
          {step === 'level' && 'Tout le contenu sera disponible'}
          {step === 'notifications' && 'Active les rappels pour ne rien oublier'}
        </Text>
      </View>

      {step === 'welcome' && (
        <View style={styles.welcomeGrid}>
          <View style={[styles.welcomeCard, { backgroundColor: theme.colors.surface }]}>
            <Text style={styles.welcomeIcon}>📚</Text>
            <Text style={[styles.welcomeLabel, { color: theme.colors.text }]}>Flashcards</Text>
            <Text style={[styles.welcomeDesc, { color: theme.colors.textSecondary }]}>Répétition espacée</Text>
          </View>
          <View style={[styles.welcomeCard, { backgroundColor: theme.colors.surface }]}>
            <Text style={styles.welcomeIcon}>🐣</Text>
            <Text style={[styles.welcomeLabel, { color: theme.colors.text }]}>Ma Créature</Text>
            <Text style={[styles.welcomeDesc, { color: theme.colors.textSecondary }]}>Évolue avec toi</Text>
          </View>
          <View style={[styles.welcomeCard, { backgroundColor: theme.colors.surface }]}>
            <Text style={styles.welcomeIcon}>🩺</Text>
            <Text style={[styles.welcomeLabel, { color: theme.colors.text }]}>Assistant IA</Text>
            <Text style={[styles.welcomeDesc, { color: theme.colors.textSecondary }]}>Questions médecine</Text>
          </View>
        </View>
      )}

      {step === 'features' && (
        <View style={styles.featuresList}>
          <View style={[styles.featureCard, { backgroundColor: theme.colors.primary + '15', borderLeftColor: theme.colors.primary }]}>
            <Text style={styles.featureIcon}>🔥</Text>
            <View style={styles.featureText}>
              <Text style={[styles.featureTitle, { color: theme.colors.text }]}>La série</Text>
              <Text style={[styles.featureDesc, { color: theme.colors.textSecondary }]}>
                Révise au moins 1 jour sur 2 pour garder ta série. Plus elle est longue, plus tu progresses !
              </Text>
            </View>
          </View>
          <View style={[styles.featureCard, { backgroundColor: theme.colors.secondary + '15', borderLeftColor: theme.colors.secondary }]}>
            <Text style={styles.featureIcon}>🎯</Text>
            <View style={styles.featureText}>
              <Text style={[styles.featureTitle, { color: theme.colors.text }]}>Le défi quotidien</Text>
              <Text style={[styles.featureDesc, { color: theme.colors.textSecondary }]}>
                Fixe un objectif (ex. 30 min) et atteins-le chaque jour. Tu gagnes des sandwiches !
              </Text>
            </View>
          </View>
          <View style={[styles.featureCard, { backgroundColor: theme.colors.accent + '15', borderLeftColor: theme.colors.accent }]}>
            <Text style={styles.featureIcon}>🥚</Text>
            <View style={styles.featureText}>
              <Text style={[styles.featureTitle, { color: theme.colors.text }]}>Ta créature</Text>
              <Text style={[styles.featureDesc, { color: theme.colors.textSecondary }]}>
                Un poussin qui évolue : œuf → poussin → poule → aigle → dragon → étoile… Nourris-le avec tes sandwiches !
              </Text>
            </View>
          </View>
        </View>
      )}

      {step === 'language' && (
        <View style={styles.grid}>
          {LANGUAGES.map((lang) => (
            <TouchableOpacity
              key={lang.code}
              style={[
                styles.card,
                { backgroundColor: theme.colors.surface },
                language === lang.code && { borderColor: theme.colors.primary, borderWidth: 2 },
              ]}
              onPress={() => handleLanguageSelect(lang.code)}
              activeOpacity={0.8}
            >
              <Text style={styles.cardEmoji}>{lang.flag}</Text>
              <Text style={[styles.cardLabel, { color: theme.colors.text }]}>{lang.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}

      {step === 'country' && (
        <View style={styles.grid}>
          {COUNTRIES.map((c) => (
            <TouchableOpacity
              key={c.code}
              style={[
                styles.card,
                { backgroundColor: theme.colors.surface },
                country === c.code && { borderColor: theme.colors.primary, borderWidth: 2 },
              ]}
              onPress={() => handleCountrySelect(c.code)}
              activeOpacity={0.8}
            >
              <Text style={styles.cardEmoji}>{c.flag}</Text>
              <Text style={[styles.cardLabel, { color: theme.colors.text }]}>{c.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}

      {step === 'level' && (
        <View style={styles.levelList}>
          {levels.map((lvl) => (
            <TouchableOpacity
              key={lvl.id}
              style={[
                styles.levelCard,
                { backgroundColor: theme.colors.surface },
                schoolLevel === lvl.id && { borderColor: theme.colors.primary, borderWidth: 2 },
              ]}
              onPress={() => handleLevelSelect(lvl.id)}
              activeOpacity={0.8}
            >
              <Text style={[styles.levelLabel, { color: theme.colors.text }]}>{lvl.label}</Text>
              {schoolLevel === lvl.id && (
                <Text style={[styles.check, { color: theme.colors.primary }]}>✓</Text>
              )}
            </TouchableOpacity>
          ))}
        </View>
      )}

      {step === 'notifications' && (
        <View style={styles.notifSection}>
          <TouchableOpacity
            style={[
              styles.notifCard,
              { backgroundColor: theme.colors.surface },
              notificationsEnabled && { borderColor: theme.colors.primary, borderWidth: 2 },
            ]}
            onPress={handleEnableNotifications}
          >
            <Text style={styles.notifIcon}>{notificationsEnabled ? '🔔' : '🔕'}</Text>
            <Text style={[styles.notifLabel, { color: theme.colors.text }]}>
              {notificationsEnabled ? 'Rappels activés' : 'Activer les rappels'}
            </Text>
            <Text style={[styles.notifHint, { color: theme.colors.textSecondary }]}>
              Cartes à réviser, série, défi quotidien
            </Text>
          </TouchableOpacity>
          <Text style={[styles.hourLabel, { color: theme.colors.text }]}>Heure préférée</Text>
          <View style={styles.hourRow}>
            {REVIEW_HOURS.map((h) => (
              <TouchableOpacity
                key={h}
                style={[
                  styles.hourBtn,
                  { backgroundColor: theme.colors.surface },
                  reviewHour === h && { backgroundColor: theme.colors.primary },
                ]}
                onPress={() => setReviewHour(h)}
              >
                <Text style={[styles.hourText, { color: reviewHour === h ? '#fff' : theme.colors.text }]}>{h}h</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      )}

      <View style={styles.footer}>
        {step === 'welcome' && (
          <TouchableOpacity
            style={[styles.finishBtn, { backgroundColor: theme.colors.primary, flex: 1 }]}
            onPress={handleWelcomeNext}
          >
            <Text style={[styles.finishText, { color: theme.colors.buttonText }]}>Commencer →</Text>
          </TouchableOpacity>
        )}
        {step === 'features' && (
          <TouchableOpacity
            style={[styles.finishBtn, { backgroundColor: theme.colors.primary, flex: 1 }]}
            onPress={handleFeaturesNext}
          >
            <Text style={[styles.finishText, { color: theme.colors.buttonText }]}>J'ai compris →</Text>
          </TouchableOpacity>
        )}
        {step === 'language' && (
          <TouchableOpacity style={styles.backBtn} onPress={() => setStep('features')}>
            <Text style={[styles.backText, { color: theme.colors.primary }]}>← Retour</Text>
          </TouchableOpacity>
        )}
        {step === 'country' && (
          <TouchableOpacity
            style={styles.backBtn}
            onPress={() => setStep('language')}
          >
            <Text style={[styles.backText, { color: theme.colors.primary }]}>← Retour</Text>
          </TouchableOpacity>
        )}
        {step === 'level' && (
          <>
            <TouchableOpacity style={styles.backBtn} onPress={() => setStep('country')}>
              <Text style={[styles.backText, { color: theme.colors.primary }]}>← Retour</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.finishBtn, { backgroundColor: theme.colors.primary }, !canFinish && { opacity: 0.5 }]}
              onPress={canFinish ? handleLevelNext : undefined}
              disabled={!canFinish}
            >
              <Text style={[styles.finishText, { color: theme.colors.buttonText }]}>Suivant →</Text>
            </TouchableOpacity>
          </>
        )}
        {step === 'notifications' && (
          <>
            <TouchableOpacity style={styles.backBtn} onPress={() => setStep('level')}>
              <Text style={[styles.backText, { color: theme.colors.primary }]}>← Retour</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.finishBtn, { backgroundColor: theme.colors.primary, flex: 1 }]}
              onPress={handleFinish}
            >
              <Text style={[styles.finishText, { color: theme.colors.buttonText }]}>C'est parti →</Text>
            </TouchableOpacity>
          </>
        )}
      </View>
    </ScrollView>
    </SafeAreaView>
  );
}

function createStyles(theme: { colors: Record<string, string> }) {
  return StyleSheet.create({
    container: { flex: 1 },
    scroll: { flex: 1 },
    content: { padding: 24, paddingBottom: 48 },
    header: { marginBottom: 28 },
    title: { fontSize: 24, fontWeight: '700' },
    subtitle: { fontSize: 15, marginTop: 8 },
    grid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 12,
    },
    card: {
      width: '47%',
      padding: 20,
      borderRadius: 16,
      alignItems: 'center',
      ...Platform.select({
        ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 8 },
        android: { elevation: 4 },
      }),
    },
    cardEmoji: { fontSize: 32, marginBottom: 8 },
    cardLabel: { fontSize: 15, fontWeight: '600', textAlign: 'center' },
    levelList: { gap: 12 },
    levelCard: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: 20,
      borderRadius: 16,
      ...Platform.select({
        ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 8 },
        android: { elevation: 4 },
      }),
    },
    levelLabel: { fontSize: 16, fontWeight: '600', flex: 1 },
    check: { fontSize: 20, fontWeight: '700' },
    welcomeGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginBottom: 24 },
    welcomeCard: { width: '31%', padding: 16, borderRadius: 16, alignItems: 'center' },
    welcomeIcon: { fontSize: 36, marginBottom: 8 },
    welcomeLabel: { fontSize: 14, fontWeight: '700' },
    welcomeDesc: { fontSize: 11, marginTop: 4 },
    featuresList: { gap: 16, marginBottom: 24 },
    featureCard: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      padding: 18,
      borderRadius: 16,
      borderLeftWidth: 4,
    },
    featureIcon: { fontSize: 36, marginRight: 14 },
    featureText: { flex: 1 },
    featureTitle: { fontSize: 17, fontWeight: '700', marginBottom: 6 },
    featureDesc: { fontSize: 14, lineHeight: 20 },
    notifSection: { marginBottom: 24 },
    notifCard: { padding: 20, borderRadius: 16, marginBottom: 20 },
    notifIcon: { fontSize: 32, marginBottom: 8 },
    notifLabel: { fontSize: 17, fontWeight: '700' },
    notifHint: { fontSize: 14, marginTop: 4 },
    hourLabel: { fontSize: 16, fontWeight: '600', marginBottom: 12 },
    hourRow: { flexDirection: 'row', gap: 10 },
    hourBtn: { paddingHorizontal: 20, paddingVertical: 12, borderRadius: 12 },
    hourText: { fontSize: 16, fontWeight: '600' },
    footer: {
      marginTop: 32,
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      gap: 16,
    },
    backBtn: { padding: 12 },
    backText: { fontSize: 16, fontWeight: '600' },
    finishBtn: {
      flex: 1,
      paddingVertical: 16,
      borderRadius: 14,
      alignItems: 'center',
    },
    finishText: { fontSize: 17, fontWeight: '700' },
  });
}
