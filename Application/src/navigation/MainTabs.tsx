/**
 * Navigation - 5 onglets alignés + bouton chatbot déplaçable
 * Accueil | Apprendre | Créer | Créature | Profil
 */
import React from 'react';
import { Text, ScrollView, TouchableOpacity, View, StyleSheet, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useTheme } from '../contexts/ThemeContext';
import { useTranslation } from '../hooks/useTranslation';
import { hapticSelection } from '../utils/haptics';
import { HomeScreen } from '../screens/HomeScreen';
import { FlashcardsScreen } from '../screens/FlashcardsScreen';
import { QuizScreen } from '../screens/QuizScreen';
import { ExamScreen } from '../screens/ExamScreen';
import { PDFQuizGeneratorScreen } from '../screens/PDFQuizGeneratorScreen';
import { ClassroomScreen } from '../screens/ClassroomScreen';
import { PomodoroScreen } from '../screens/PomodoroScreen';
import { GameScreen } from '../screens/GameScreen';
import { PeriodicTableClickScreen } from '../screens/PeriodicTableClickScreen';
import { BioGameScreen, type BioGameType } from '../screens/BioGameScreen';
import { BioConstructionScreen } from '../screens/BioConstructionScreen';
import { AminoAcidStructureGameScreen } from '../screens/AminoAcidStructureGameScreen';
import { AminoAcidViewerScreen } from '../screens/AminoAcidViewerScreen';
import { ThemeGamesScreen, type GameTheme } from '../screens/ThemeGamesScreen';
import { BlockBlastRevisionScreen } from '../screens/BlockBlastRevisionScreen';
import { AmbientSoundsScreen } from '../screens/AmbientSoundsScreen';
import { DuelScreen } from '../screens/DuelScreen';
import { CelluleScreen } from '../screens/CelluleScreen';
import { OrdreScreen } from '../screens/OrdreScreen';
import { MemoryScreen } from '../screens/MemoryScreen';
import { DocumentsScreen } from '../screens/DocumentsScreen';
import { QuestionsScreen } from '../screens/QuestionsScreen';
import { DocumentEditorScreen } from '../screens/DocumentEditorScreen';
import { PDFViewerScreen } from '../screens/PDFViewerScreen';
import { CalendarScreen } from '../screens/CalendarScreen';
import { AnatomyScreen } from '../screens/AnatomyScreen';
import { MedicalChatScreen } from '../screens/MedicalChatScreen';
import { SocialHubScreen } from '../screens/SocialHubScreen';
import { StudySheetsScreen } from '../screens/StudySheetsScreen';
import { CreatureScreen } from '../screens/CreatureScreen';
import { ProfileScreen } from '../screens/ProfileScreen';
import { SettingsScreen } from '../screens/SettingsScreen';
import { BoutiqueScreen } from '../screens/BoutiqueScreen';
import { StatsScreen } from '../screens/StatsScreen';
import { getHeaderTitleStyle } from '../theme/getHeaderStyle';
import { typography } from '../theme/typography';
import { ErrorBoundary } from '../components/ErrorBoundary';

const Tab = createBottomTabNavigator();

/** Enveloppe un écran dans ErrorBoundary pour éviter qu'un crash bloque tout l'onglet (web) */
function withTabErrorBoundary<P extends object>(Component: React.ComponentType<P>) {
  return function SafeTabScreen(props: P) {
    return (
      <ErrorBoundary
        fallback={
          <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24, backgroundColor: '#F8FAFC' }}>
            <Text style={{ fontSize: 48, marginBottom: 16 }}>⚠️</Text>
            <Text style={{ fontSize: 16, textAlign: 'center', color: '#64748B', marginBottom: 8 }}>
              {Platform.OS === 'web' ? 'Cette section a un souci sur le web. Utilise l\'app mobile pour y accéder.' : 'Une erreur s\'est produite.'}
            </Text>
          </View>
        }
      >
        <Component {...props} />
      </ErrorBoundary>
    );
  };
}
const ApprendreStack = createNativeStackNavigator();
const JeuStack = createNativeStackNavigator();
const CreerStack = createNativeStackNavigator();
const ProfileStack = createNativeStackNavigator();

function BioGameScreenWrapper({ route }: { route: { params?: { gameType?: BioGameType } } }) {
  const gameType = (route.params?.gameType ?? 'aminoAcids') as BioGameType;
  return <BioGameScreen gameType={gameType} />;
}

function JeuStackNavigator() {
  const { theme } = useTheme();
  const { t } = useTranslation();
  const gameTitles: Record<string, string> = {
    aminoAcids: t.games.aminoAcids,
    periodic: t.games.periodicTable,
    glucides: t.games.glucides,
    fattyAcids: t.games.fattyAcids,
  };
  return (
    <JeuStack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: theme.colors.surface },
        headerTintColor: theme.colors.text,
        headerTitleStyle: getHeaderTitleStyle(),
        contentStyle: { backgroundColor: theme.colors.background },
        animation: 'slide_from_right',
        animationDuration: 280,
      }}
    >
      <JeuStack.Screen name="Game" component={GameScreen} options={{ title: t.games.title }} />
      <JeuStack.Screen name="Duel" component={DuelScreen} options={{ title: t.games.duel }} />
      <JeuStack.Screen name="Cellule" component={CelluleScreen} options={{ title: t.games.cellule }} />
      <JeuStack.Screen name="Ordre" component={OrdreScreen} options={{ title: t.games.ordre }} />
      <JeuStack.Screen name="Memory" component={MemoryScreen} options={{ title: t.games.memory }} />
      <JeuStack.Screen
        name="ThemeGames"
        component={ThemeGamesScreen}
        options={({ route }) => {
          const th = (route.params as { theme?: GameTheme })?.theme;
          return { title: gameTitles[th ?? ''] ?? t.games.title };
        }}
      />
      <JeuStack.Screen name="PeriodicTableClick" component={PeriodicTableClickScreen} options={{ title: t.games.clickGame }} />
      <JeuStack.Screen
        name="BioGame"
        component={BioGameScreenWrapper}
        options={({ route }) => {
          const gt = (route.params as { gameType?: string })?.gameType;
          return { title: gameTitles[gt ?? ''] ?? t.games.aminoAcids };
        }}
      />
      <JeuStack.Screen name="BioConstruction" component={BioConstructionScreen} options={{ title: t.games.construction }} />
      <JeuStack.Screen name="AminoAcidStructureGame" component={AminoAcidStructureGameScreen} options={{ title: t.games.structure }} />
      <JeuStack.Screen name="AminoAcidViewer" component={AminoAcidViewerScreen} options={{ title: t.games.viewer }} />
      <JeuStack.Screen name="BlockBlastRevision" component={BlockBlastRevisionScreen} options={{ title: t.games.blockBlast, headerShown: false }} />
    </JeuStack.Navigator>
  );
}

function ProfileStackNavigator() {
  const { theme } = useTheme();
  const { t } = useTranslation();
  return (
    <ProfileStack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: theme.colors.surface },
        headerTintColor: theme.colors.text,
        headerTitleStyle: getHeaderTitleStyle(),
        contentStyle: { backgroundColor: theme.colors.background },
        animation: 'slide_from_right',
        animationDuration: 280,
      }}
    >
      <ProfileStack.Screen
        name="Profile"
        component={ProfileScreen}
        options={({ navigation }) => ({
          title: t.nav.profile,
          headerRight: () => (
            <TouchableOpacity
              onPress={() => navigation.navigate('Settings')}
              style={{ paddingHorizontal: 16, paddingVertical: 8 }}
              hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
            >
              <Text style={{ fontSize: 22 }}>⚙️</Text>
            </TouchableOpacity>
          ),
        })}
      />
      <ProfileStack.Screen name="Settings" component={SettingsScreen} options={{ title: t.nav.settings }} />
      <ProfileStack.Screen name="Stats" component={StatsScreen} options={{ title: t.profile.stats }} />
      <ProfileStack.Screen name="Boutique" component={BoutiqueScreen} options={{ title: t.nav.shop }} />
    </ProfileStack.Navigator>
  );
}

function CreerStackNavigator() {
  const { theme } = useTheme();
  const { t } = useTranslation();
  return (
    <CreerStack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: theme.colors.surface },
        headerTintColor: theme.colors.text,
        headerTitleStyle: getHeaderTitleStyle(),
        contentStyle: { backgroundColor: theme.colors.background },
        animation: 'slide_from_right',
        animationDuration: 280,
      }}
    >
      <CreerStack.Screen name="Documents" component={DocumentsScreen} options={{ title: t.nav.create }} />
      <CreerStack.Screen name="Questions" component={QuestionsScreen} options={{ title: t.nav.questions }} />
      <CreerStack.Screen name="PDFViewer" component={PDFViewerScreen} options={{ title: t.nav.pdf }} />
      <CreerStack.Screen name="DocumentEditor" component={DocumentEditorScreen} options={{ title: t.nav.document }} />
    </CreerStack.Navigator>
  );
}

function ApprendreStackNavigator() {
  const { theme } = useTheme();
  const { t } = useTranslation();
  return (
    <ApprendreStack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: theme.colors.surface },
        headerTintColor: theme.colors.text,
        headerTitleStyle: getHeaderTitleStyle(),
        contentStyle: { backgroundColor: theme.colors.background },
        animation: 'slide_from_right',
        animationDuration: 280,
      }}
    >
      <ApprendreStack.Screen name="ApprendreHome" component={LearnHubScreen} options={{ title: t.nav.learn, headerShown: false }} />
      <ApprendreStack.Screen name="Flashcards" component={FlashcardsScreen} options={{ title: t.nav.flashcards }} />
      <ApprendreStack.Screen name="Quiz" component={QuizScreen} options={{ title: t.nav.quiz }} />
      <ApprendreStack.Screen name="Exam" component={ExamScreen} options={{ title: t.learnHub.exam }} />
      <ApprendreStack.Screen name="PDFQuizGenerator" component={PDFQuizGeneratorScreen} options={{ title: t.learnHub.quizPdf }} />
      <ApprendreStack.Screen name="Classroom" component={ClassroomScreen} options={{ title: t.nav.classroom }} />
      <ApprendreStack.Screen name="StudySheets" component={StudySheetsScreen} options={{ title: t.learnHub.studySheets }} />
      <ApprendreStack.Screen name="Pomodoro" component={PomodoroScreen} options={{ title: t.nav.pomodoro }} />
      <ApprendreStack.Screen name="Calendar" component={CalendarScreen} options={{ title: t.nav.calendar }} />
      <ApprendreStack.Screen name="Anatomy" component={AnatomyScreen} options={{ title: t.nav.anatomy }} />
      <ApprendreStack.Screen name="AmbientSounds" component={AmbientSoundsScreen} options={{ title: t.learnHub.sounds }} />
      <ApprendreStack.Screen name="MedicalChat" component={MedicalChatScreen} options={{ title: t.nav.medicalChat }} />
      <ApprendreStack.Screen name="SocialHub" component={SocialHubScreen} options={{ title: t.nav.community }} />
      <ApprendreStack.Screen name="Jeux" component={JeuStackNavigator} options={{ headerShown: false }} />
    </ApprendreStack.Navigator>
  );
}

/** Hub Apprendre - Classroom en vedette (cœur de l'app) | Priorité (Flashcards, Jeux) | Révision | Outils | Plus */
function LearnHubScreen() {
  const { theme } = useTheme();
  const { t } = useTranslation();
  const navigation = useNavigation();
  const nav = (name: string) => {
    hapticSelection();
    (navigation as any).navigate(name);
  };
  const styles = StyleSheet.create({
    container: { flex: 1, padding: 24 },
    title: { fontSize: theme.fontSize.xxl, fontFamily: typography.fontFamily.bold, color: theme.colors.text, marginBottom: 4 },
    subtitle: { fontSize: theme.fontSize.sm, fontFamily: typography.fontFamily.regular, color: theme.colors.textSecondary, marginBottom: 20 },
    sectionTitle: { fontSize: theme.fontSize.sm, fontFamily: typography.fontFamily.semiBold, color: theme.colors.textSecondary, marginTop: 20, marginBottom: 10, textTransform: 'uppercase', letterSpacing: 0.5 },
    classroomHero: {
      padding: 20,
      borderRadius: 20,
      marginBottom: 16,
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: 120,
    },
    classroomBadge: {
      alignSelf: 'flex-start',
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: 8,
      marginBottom: 8,
    },
    classroomBadgeText: { fontFamily: typography.fontFamily.semiBold, fontSize: 10, color: '#fff', letterSpacing: 0.5 },
    classroomIcon: { fontSize: 36, marginBottom: 8 },
    classroomLabel: { fontFamily: typography.fontFamily.bold, fontSize: theme.fontSize.lg, color: '#fff', textAlign: 'center' },
    classroomDesc: { fontFamily: typography.fontFamily.regular, fontSize: theme.fontSize.sm, color: 'rgba(255,255,255,0.9)', marginTop: 4, textAlign: 'center' },
    heroRow: { flexDirection: 'row', gap: 12, marginBottom: 4 },
    heroCard: {
      flex: 1,
      padding: 14,
      borderRadius: 16,
      minHeight: 96,
      alignItems: 'center',
      justifyContent: 'center',
    },
    heroIcon: { fontSize: 26, marginBottom: 6 },
    heroLabel: { fontFamily: typography.fontFamily.bold, fontSize: theme.fontSize.sm, color: '#fff', textAlign: 'center' },
    card: {
      flexDirection: 'row',
      alignItems: 'center',
      padding: 16,
      borderRadius: 14,
      backgroundColor: theme.colors.surface,
      marginBottom: 10,
    },
    cardSmall: {
      flexDirection: 'row',
      alignItems: 'center',
      padding: 12,
      borderRadius: 12,
      backgroundColor: theme.colors.surfaceMuted,
      marginBottom: 8,
    },
    icon: { fontSize: 24, marginRight: 14 },
    iconSmall: { fontSize: 20, marginRight: 10 },
    label: { fontFamily: typography.fontFamily.bold, color: theme.colors.text, fontSize: theme.fontSize.md },
    labelSmall: { fontFamily: typography.fontFamily.medium, color: theme.colors.text, fontSize: theme.fontSize.sm },
    desc: { fontFamily: typography.fontFamily.regular, color: theme.colors.textSecondary, fontSize: theme.fontSize.xs, marginTop: 2 },
  });

  const priorityItems = [
    { icon: '📚', label: t.learnHub.flashcards, nav: 'Flashcards', color: '#8B5CF6' },
    { icon: '🎮', label: t.learnHub.games, nav: 'Jeux', color: theme.colors.secondary },
  ];
  const revisionItems = [
    { icon: '📝', label: t.learnHub.quiz, desc: t.learnHub.quizDesc, nav: 'Quiz' },
    { icon: '🏆', label: t.learnHub.exam, desc: t.learnHub.examDesc, nav: 'Exam' },
    { icon: '📋', label: t.learnHub.studySheets, desc: t.learnHub.studySheetsDesc, nav: 'StudySheets' },
    { icon: '🍅', label: t.learnHub.pomodoro, desc: t.learnHub.pomodoroDesc, nav: 'Pomodoro' },
    { icon: '📅', label: t.learnHub.calendar, desc: t.learnHub.calendarDesc, nav: 'Calendar' },
  ];
  const toolsItems = [
    { icon: '🦴', label: t.learnHub.anatomy, desc: t.learnHub.anatomyDesc, nav: 'Anatomy' },
    { icon: '📄', label: t.learnHub.quizPdf, desc: t.learnHub.quizPdfDesc || 'PDF → IA → quiz', nav: 'PDFQuizGenerator' },
  ];
  const moreItems = [
    { icon: '🎵', label: t.learnHub.sounds, nav: 'AmbientSounds' },
    { icon: '🩺', label: t.learnHub.medicalChat, nav: 'MedicalChat' },
    { icon: '🌐', label: t.learnHub.community, nav: 'SocialHub' },
  ];

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]} edges={['top']}>
      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: 48 }} showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>{t.learnHub.title}</Text>
        <Text style={styles.subtitle}>{t.learnHub.subtitle}</Text>

        {/* Classroom - Cœur de l'app, notre atout */}
        <TouchableOpacity
          style={[styles.classroomHero, { backgroundColor: theme.colors.primary }]}
          onPress={() => nav('Classroom')}
          activeOpacity={0.9}
        >
          <View style={[styles.classroomBadge, { backgroundColor: 'rgba(0,0,0,0.25)' }]}>
            <Text style={styles.classroomBadgeText}>{t.learnHub.classroomHeroBadge}</Text>
          </View>
          <Text style={styles.classroomIcon}>📺</Text>
          <Text style={styles.classroomLabel}>{t.learnHub.classroom}</Text>
          <Text style={styles.classroomDesc}>{t.learnHub.classroomDesc}</Text>
        </TouchableOpacity>

        {/* Priorité : Flashcards, Jeux */}
        <Text style={styles.sectionTitle}>{t.learnHub.sectionPriority}</Text>
        <View style={styles.heroRow}>
          {priorityItems.map((item) => (
            <TouchableOpacity key={item.nav} style={[styles.heroCard, { backgroundColor: item.color }]} onPress={() => nav(item.nav)} activeOpacity={0.9}>
              <Text style={styles.heroIcon}>{item.icon}</Text>
              <Text style={styles.heroLabel} numberOfLines={2}>{item.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Révision */}
        <Text style={styles.sectionTitle}>{t.learnHub.sectionRevision}</Text>
        {revisionItems.map((item) => (
          <TouchableOpacity key={item.nav} style={[styles.card, { borderLeftWidth: 4, borderLeftColor: theme.colors.primary }]} onPress={() => nav(item.nav)} activeOpacity={0.8}>
            <Text style={styles.icon}>{item.icon}</Text>
            <View style={{ flex: 1 }}>
              <Text style={styles.label}>{item.label}</Text>
              <Text style={styles.desc}>{item.desc}</Text>
            </View>
            <Text style={{ fontSize: theme.fontSize.lg, color: theme.colors.primary }}>→</Text>
          </TouchableOpacity>
        ))}

        {/* Outils */}
        <Text style={styles.sectionTitle}>{t.learnHub.sectionTools}</Text>
        {toolsItems.map((item) => (
          <TouchableOpacity key={item.nav} style={styles.card} onPress={() => nav(item.nav)} activeOpacity={0.8}>
            <Text style={styles.icon}>{item.icon}</Text>
            <View style={{ flex: 1 }}>
              <Text style={styles.label}>{item.label}</Text>
              <Text style={styles.desc}>{item.desc}</Text>
            </View>
            <Text style={{ fontSize: theme.fontSize.lg, color: theme.colors.textSecondary }}>→</Text>
          </TouchableOpacity>
        ))}

        {/* Plus (compact) */}
        <Text style={styles.sectionTitle}>{t.learnHub.sectionMore}</Text>
        {moreItems.map((item) => (
          <TouchableOpacity key={item.nav} style={styles.cardSmall} onPress={() => nav(item.nav)} activeOpacity={0.8}>
            <Text style={styles.iconSmall}>{item.icon}</Text>
            <Text style={styles.labelSmall}>{item.label}</Text>
            <Text style={{ fontSize: theme.fontSize.sm, color: theme.colors.textSecondary }}>→</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const TAB_NAMES = ['Accueil', 'Apprendre', 'Créer', 'Créature', 'Profil', 'Assistant'] as const;

export function MainTabs() {
  const { theme } = useTheme();
  const { t } = useTranslation();
  const TAB_CONFIG = [
    { name: TAB_NAMES[0], component: withTabErrorBoundary(HomeScreen), title: t.tabs.home, icon: '🏠', headerShown: true as const },
    { name: TAB_NAMES[1], component: withTabErrorBoundary(ApprendreStackNavigator), title: t.tabs.learn, icon: '📚', headerShown: false as const },
    { name: TAB_NAMES[2], component: withTabErrorBoundary(CreerStackNavigator), title: t.tabs.create, icon: '✏️', headerShown: false as const },
    { name: TAB_NAMES[3], component: withTabErrorBoundary(CreatureScreen), title: t.tabs.creature, icon: '🐣' },
    { name: TAB_NAMES[4], component: withTabErrorBoundary(ProfileStackNavigator), title: t.tabs.profile, icon: '👤', headerShown: false },
    { name: TAB_NAMES[5], component: withTabErrorBoundary(MedicalChatScreen), title: t.tabs.ai, icon: '🩺', headerShown: true as const, isAI: true },
  ] as const;

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: true,
        headerStyle: { backgroundColor: theme.colors.surface },
        headerTintColor: theme.colors.text,
        headerTitleStyle: getHeaderTitleStyle(),
        tabBarActiveTintColor: theme.colors.primary,
        tabBarInactiveTintColor: theme.colors.textSecondary,
        tabBarStyle: { backgroundColor: theme.colors.surface, borderTopColor: theme.colors.border },
        tabBarLabelStyle: { fontSize: 11, fontFamily: typography.fontFamily.medium },
      }}
    >
      {TAB_CONFIG.map((tab) => (
        <Tab.Screen
          key={tab.name}
          name={tab.name}
          component={tab.component}
          options={{
            title: tab.title,
            headerShown: 'headerShown' in tab ? tab.headerShown : true,
            tabBarIcon: ({ focused }) => (
              <TabIcon emoji={tab.icon} color={focused ? theme.colors.primary : theme.colors.textSecondary} isAI={'isAI' in tab && tab.isAI} />
            ),
            tabBarLabel: 'isAI' in tab && tab.isAI ? t.tabs.ai : tab.title,
          }}
        />
      ))}
    </Tab.Navigator>
  );
}

function TabIcon({ emoji, color, isAI }: { emoji: string; color: string; isAI?: boolean }) {
  return (
    <View style={isAI ? { backgroundColor: color + '25', padding: 6, borderRadius: 12 } : undefined}>
      <Text style={{ fontSize: 22 }}>{emoji}</Text>
    </View>
  );
}
