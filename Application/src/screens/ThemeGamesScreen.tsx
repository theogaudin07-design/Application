/**
 * Écran des jeux par thème - Acides Aminés, Tableau Périodique, Glucides, Acides Gras
 * Affiche tous les jeux et contenus liés au thème sélectionné
 */
import React, { useState, useCallback } from 'react';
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
import { PERIODIC_ELEMENTS, PeriodicElement } from '../data/periodicTable';
import { GLUCIDES } from '../data/glucides';
import { FATTY_ACIDS } from '../data/fattyAcids';

export type GameTheme = 'aminoAcids' | 'periodic' | 'glucides' | 'fattyAcids';

interface GameLink {
  id: string;
  label: string;
  icon: string;
  desc: string;
  color: string;
}

const THEME_CONFIG: Record<
  GameTheme,
  { title: string; icon: string; color: string; games: GameLink[] }
> = {
  aminoAcids: {
    title: 'Acides Aminés',
    icon: '🧬',
    color: '#EC4899',
    games: [
      { id: 'AminoAcids', label: 'Nom → Code 3 lettres', icon: '📝', desc: 'Associe le nom au code', color: '#EC4899' },
      { id: 'AminoAcidStructure', label: 'Structure (R + composants)', icon: '🔬', desc: 'Identifie l\'acide à partir de R', color: '#06B6D4' },
      { id: 'AminoAcidViewer', label: 'Visualiseur Structures', icon: '📐', desc: 'Développée, semi-dév, 3D', color: '#8B5CF6' },
    ],
  },
  periodic: {
    title: 'Tableau Périodique',
    icon: '⚛️',
    color: '#8B5CF6',
    games: [
      { id: 'PeriodicTableClick', label: 'Jeu Clic + Timer', icon: '⏱️', desc: 'Trouve les éléments à la chaîne', color: '#8B5CF6' },
    ],
  },
  glucides: {
    title: 'Glucides',
    icon: '🍞',
    color: '#F59E0B',
    games: [
      { id: 'Glucides', label: 'Nom → Type', icon: '📋', desc: 'Monosaccharide, disaccharide, polysaccharide', color: '#F59E0B' },
      { id: 'GlucidesFormula', label: 'Nom → Formule', icon: '🧪', desc: 'Associe le glucide à sa formule', color: '#F59E0B' },
    ],
  },
  fattyAcids: {
    title: 'Acides Gras',
    icon: '🫒',
    color: '#10B981',
    games: [
      { id: 'FattyAcids', label: 'Nom → Formule', icon: '🧪', desc: 'C4:0, C18:1, C20:5 ω-3...', color: '#10B981' },
      { id: 'FattyAcidsType', label: 'Nom → Type', icon: '📋', desc: 'Saturé, mono ou poly-insaturé', color: '#10B981' },
    ],
  },
};

type QuizMode = 'symbol-to-name' | 'name-to-symbol';
type BioQuizMode = 'name-to-type' | 'name-to-formula';

function shuffle<T>(arr: T[]): T[] {
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

interface ThemeGamesScreenProps {
  route: { params?: { theme?: GameTheme } };
  navigation?: { navigate: (s: string, p?: object) => void };
}

export function ThemeGamesScreen({ route, navigation }: ThemeGamesScreenProps) {
  const themeId = (route.params?.theme ?? 'aminoAcids') as GameTheme;
  const config = THEME_CONFIG[themeId];
  const { theme } = useTheme();
  const styles = createStyles(theme);
  const gameBg = theme.colors.gameBg ?? theme.colors.background;

  const [quizMode, setQuizMode] = useState<QuizMode>('symbol-to-name');
  const [bioQuizMode, setBioQuizMode] = useState<BioQuizMode>('name-to-type');
  const [current, setCurrent] = useState<PeriodicElement | null>(null);
  const [options, setOptions] = useState<string[]>([]);
  const [score, setScore] = useState(0);
  const [round, setRound] = useState(0);
  const [message, setMessage] = useState<string | null>(null);

  const [bioCurrent, setBioCurrent] = useState<{ question: string; correct: string } | null>(null);
  const [bioOptions, setBioOptions] = useState<string[]>([]);
  const [bioScore, setBioScore] = useState(0);
  const [bioRound, setBioRound] = useState(0);
  const [bioMessage, setBioMessage] = useState<string | null>(null);

  const pickNext = useCallback(() => {
    const elem = PERIODIC_ELEMENTS[Math.floor(Math.random() * PERIODIC_ELEMENTS.length)];
    setCurrent(elem);
    const wrongPool = PERIODIC_ELEMENTS.filter((e) =>
      quizMode === 'symbol-to-name' ? e.name !== elem.name : e.symbol !== elem.symbol
    );
    const wrong = shuffle(wrongPool).slice(0, 3).map((e) => (quizMode === 'symbol-to-name' ? e.name : e.symbol));
    const correct = quizMode === 'symbol-to-name' ? elem.name : elem.symbol;
    setOptions(shuffle([correct, ...wrong]));
    setRound((r) => r + 1);
  }, [quizMode]);

  const pickNextBio = useCallback(() => {
    if (themeId === 'glucides') {
      const withFormula = GLUCIDES.filter((g) => g.formula);
      const pool = bioQuizMode === 'name-to-formula' ? withFormula : GLUCIDES;
      if (pool.length === 0) return;
      const g = pool[Math.floor(Math.random() * pool.length)];
      const correct = bioQuizMode === 'name-to-type' ? g.type : (g.formula ?? g.type);
      const wrongPool = bioQuizMode === 'name-to-type'
        ? ['monosaccharide', 'disaccharide', 'polysaccharide', 'oligosaccharide'].filter((t) => t !== correct)
        : [...new Set(withFormula.map((x) => x.formula!))].filter((f) => f !== correct);
      const wrong = shuffle(wrongPool).slice(0, 3);
      setBioCurrent({ question: g.name, correct });
      setBioOptions(shuffle([correct, ...wrong]));
    } else if (themeId === 'fattyAcids') {
      const f = FATTY_ACIDS[Math.floor(Math.random() * FATTY_ACIDS.length)];
      const correct = bioQuizMode === 'name-to-type' ? f.type : f.formula;
      const wrongPool = bioQuizMode === 'name-to-type'
        ? ['saturé', 'mono-insaturé', 'poly-insaturé', 'trans'].filter((t) => t !== correct)
        : [...new Set(FATTY_ACIDS.map((x) => x.formula))].filter((form) => form !== correct);
      const wrong = shuffle(wrongPool).slice(0, 3);
      setBioCurrent({ question: f.name, correct });
      setBioOptions(shuffle([correct, ...wrong]));
    }
    setBioRound((r) => r + 1);
  }, [themeId, bioQuizMode]);

  React.useEffect(() => {
    if (themeId === 'periodic') pickNext();
  }, [themeId, quizMode, pickNext]);

  React.useEffect(() => {
    if (themeId === 'glucides' || themeId === 'fattyAcids') {
      setBioScore(0);
      setBioRound(0);
      setBioMessage(null);
      pickNextBio();
    }
  }, [themeId, bioQuizMode, pickNextBio]);

  const handleGameLink = (id: string) => {
    if (id === 'PeriodicTableClick') {
      navigation?.navigate('PeriodicTableClick');
    } else if (id === 'AminoAcids') {
      navigation?.navigate('BioGame', { gameType: 'aminoAcids' });
    } else if (id === 'AminoAcidStructure') {
      navigation?.navigate('AminoAcidStructureGame');
    } else if (id === 'AminoAcidViewer') {
      navigation?.navigate('AminoAcidViewer');
    } else if (id === 'FattyAcids') {
      navigation?.navigate('BioGame', { gameType: 'fattyAcids' });
    } else if (id === 'FattyAcidsType') {
      navigation?.navigate('BioGame', { gameType: 'fattyAcidsType' });
    } else if (id === 'Glucides') {
      navigation?.navigate('BioGame', { gameType: 'glucides' });
    } else if (id === 'GlucidesFormula') {
      navigation?.navigate('BioGame', { gameType: 'glucidesFormula' });
    }
  };

  const handleAnswer = (selected: string) => {
    if (!current) return;
    const correct = quizMode === 'symbol-to-name' ? current.name : current.symbol;
    if (selected === correct) {
      setScore((s) => s + 1);
      setMessage('Bien joué !');
    } else {
      setMessage(`Faux — Réponse : ${correct}`);
    }
    setTimeout(() => {
      setMessage(null);
      pickNext();
    }, 800);
  };

  const handleBioAnswer = (selected: string) => {
    if (!bioCurrent) return;
    if (selected === bioCurrent.correct) {
      setBioScore((s) => s + 1);
      setBioMessage('Bien joué !');
    } else {
      setBioMessage(`Faux — Réponse : ${bioCurrent.correct}`);
    }
    setTimeout(() => {
      setBioMessage(null);
      pickNextBio();
    }, 800);
  };

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: gameBg }]}
      contentContainerStyle={styles.content}
    >
      <View style={[styles.themeHeader, { borderLeftColor: config.color }]}>
        <Text style={styles.themeIcon}>{config.icon}</Text>
        <View>
          <Text style={[styles.themeTitle, { color: theme.colors.text }]}>{config.title}</Text>
          <Text style={[styles.themeSubtitle, { color: theme.colors.textSecondary }]}>
            {config.games.length} jeu(x) disponible(s)
          </Text>
        </View>
      </View>

      <View style={styles.gamesSection}>
        <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Jeux</Text>
        {config.games.map((g) => (
          <TouchableOpacity
            key={g.id}
            activeOpacity={0.8}
            onPress={() => handleGameLink(g.id)}
          >
            <GameCard
              style={[
                styles.gameLink,
                { borderLeftWidth: 6, borderLeftColor: g.color },
                Platform.OS === 'ios'
                  ? { shadowColor: g.color, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8 }
                  : { elevation: 8 },
              ]}
            >
              <View style={styles.gameLinkInner}>
                <View style={[styles.gameIconWrap, { backgroundColor: g.color + '20' }]}>
                  <Text style={styles.gameIcon}>{g.icon}</Text>
                </View>
                <View style={styles.gameLinkText}>
                  <Text style={[styles.gameLinkTitle, { color: theme.colors.text }]}>{g.label}</Text>
                  <Text style={[styles.gameLinkDesc, { color: theme.colors.textSecondary }]}>{g.desc}</Text>
                </View>
                <Text style={[styles.arrow, { color: g.color }]}>▶</Text>
              </View>
            </GameCard>
          </TouchableOpacity>
        ))}
      </View>

      {themeId === 'periodic' && (
        <>
          <View style={[styles.divider, { backgroundColor: theme.colors.border }]} />
          <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Quiz Tableau Périodique</Text>
          <View style={styles.scoreRow}>
            <Text style={[styles.score, { color: theme.colors.primary }]}>Score : {score}</Text>
            <Text style={[styles.round, { color: theme.colors.textSecondary }]}>Manche {round}</Text>
          </View>
          <View style={styles.modeRow}>
            <TouchableOpacity
              style={[styles.modeBtn, quizMode === 'symbol-to-name' && styles.modeBtnActive]}
              onPress={() => setQuizMode('symbol-to-name')}
            >
              <Text style={[styles.modeText, quizMode === 'symbol-to-name' && styles.modeTextActive]}>
                Symbole → Nom
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.modeBtn, quizMode === 'name-to-symbol' && styles.modeBtnActive]}
              onPress={() => setQuizMode('name-to-symbol')}
            >
              <Text style={[styles.modeText, quizMode === 'name-to-symbol' && styles.modeTextActive]}>
                Nom → Symbole
              </Text>
            </TouchableOpacity>
          </View>
          {current && (
            <GameCard variant="question" style={styles.questionCard}>
              <Text style={[styles.question, { color: theme.colors.text }]}>
                {quizMode === 'symbol-to-name' ? current.symbol : current.name}
              </Text>
              <Text style={[styles.questionHint, { color: theme.colors.textSecondary }]}>
                {quizMode === 'symbol-to-name' ? "Quel est l'élément ?" : 'Quel est le symbole ?'}
              </Text>
            </GameCard>
          )}
          <View style={styles.options}>
            {options.map((opt) => (
              <TouchableOpacity
                key={opt}
                activeOpacity={0.8}
                onPress={() => handleAnswer(opt)}
                disabled={!!message}
              >
                <GameCard variant="option" style={styles.optionBtn}>
                  <Text style={[styles.optionText, { color: theme.colors.text }]}>{opt}</Text>
                </GameCard>
              </TouchableOpacity>
            ))}
          </View>
          {message && (
            <Text style={[styles.message, { color: theme.colors.primary }]}>{message}</Text>
          )}
        </>
      )}

      {(themeId === 'glucides' || themeId === 'fattyAcids') && (
        <>
          <View style={[styles.divider, { backgroundColor: theme.colors.border }]} />
          <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
            Quiz rapide {themeId === 'glucides' ? 'Glucides' : 'Acides Gras'}
          </Text>
          <View style={styles.scoreRow}>
            <Text style={[styles.score, { color: theme.colors.primary }]}>Score : {bioScore}</Text>
            <Text style={[styles.round, { color: theme.colors.textSecondary }]}>Manche {bioRound}</Text>
          </View>
          <View style={styles.modeRow}>
            <TouchableOpacity
              style={[styles.modeBtn, bioQuizMode === 'name-to-type' && styles.modeBtnActive]}
              onPress={() => setBioQuizMode('name-to-type')}
            >
              <Text style={[styles.modeText, bioQuizMode === 'name-to-type' && styles.modeTextActive]}>
                Nom → Type
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.modeBtn, bioQuizMode === 'name-to-formula' && styles.modeBtnActive]}
              onPress={() => setBioQuizMode('name-to-formula')}
            >
              <Text style={[styles.modeText, bioQuizMode === 'name-to-formula' && styles.modeTextActive]}>
                Nom → Formule
              </Text>
            </TouchableOpacity>
          </View>
          {bioCurrent && (
            <GameCard variant="question" style={styles.questionCard}>
              <Text style={[styles.question, { color: theme.colors.text }]}>{bioCurrent.question}</Text>
              <Text style={[styles.questionHint, { color: theme.colors.textSecondary }]}>
                {bioQuizMode === 'name-to-type' ? 'Quel est le type ?' : 'Quelle est la formule ?'}
              </Text>
            </GameCard>
          )}
          <View style={styles.options}>
            {bioOptions.map((opt) => (
              <TouchableOpacity
                key={opt}
                activeOpacity={0.8}
                onPress={() => handleBioAnswer(opt)}
                disabled={!!bioMessage}
              >
                <GameCard variant="option" style={styles.optionBtn}>
                  <Text style={[styles.optionText, { color: theme.colors.text }]} numberOfLines={1}>{opt}</Text>
                </GameCard>
              </TouchableOpacity>
            ))}
          </View>
          {bioMessage && (
            <Text style={[styles.message, { color: theme.colors.primary }]}>{bioMessage}</Text>
          )}
        </>
      )}
    </ScrollView>
  );
}

function createStyles(theme: { colors: Record<string, string> }) {
  return StyleSheet.create({
    container: { flex: 1 },
    content: { padding: 24, paddingBottom: 48 },
    themeHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      padding: 20,
      backgroundColor: theme.colors.surface,
      borderRadius: 16,
      borderLeftWidth: 6,
      marginBottom: 24,
    },
    themeIcon: { fontSize: 40, marginRight: 16 },
    themeTitle: { fontSize: 22, fontWeight: '700' },
    themeSubtitle: { fontSize: 14, marginTop: 4 },
    gamesSection: { marginBottom: 24 },
    sectionTitle: { fontSize: 18, fontWeight: '700', marginBottom: 12 },
    gameLink: { marginBottom: 12 },
    gameLinkInner: { flexDirection: 'row', alignItems: 'center' },
    gameIconWrap: {
      width: 48,
      height: 48,
      borderRadius: 12,
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: 14,
    },
    gameIcon: { fontSize: 24 },
    gameLinkText: { flex: 1 },
    gameLinkTitle: { fontSize: 17, fontWeight: '700' },
    gameLinkDesc: { fontSize: 13, marginTop: 2 },
    arrow: { fontSize: 18, fontWeight: '700' },
    divider: { height: 1, marginVertical: 24 },
    scoreRow: { flexDirection: 'row', gap: 16, marginBottom: 16 },
    score: { fontSize: 16, fontWeight: '600' },
    round: { fontSize: 16 },
    modeRow: { flexDirection: 'row', gap: 12, marginBottom: 24 },
    modeBtn: {
      flex: 1,
      padding: 12,
      borderRadius: 12,
      backgroundColor: theme.colors.surfaceMuted,
      alignItems: 'center',
    },
    modeBtnActive: { backgroundColor: theme.colors.primary },
    modeText: { fontSize: 14, color: theme.colors.textSecondary },
    modeTextActive: { color: theme.colors.buttonText },
    questionCard: { marginBottom: 24, alignItems: 'center' },
    question: { fontSize: 36, fontWeight: '700' },
    questionHint: { fontSize: 14, marginTop: 8 },
    options: { gap: 12 },
    optionBtn: {
      padding: 16,
      borderRadius: 12,
      borderWidth: 2,
      borderColor: theme.colors.border,
      alignItems: 'center',
    },
    optionText: { fontSize: 18, fontWeight: '500' },
    message: { marginTop: 24, fontSize: 18, fontWeight: '600', textAlign: 'center' },
  });
}
