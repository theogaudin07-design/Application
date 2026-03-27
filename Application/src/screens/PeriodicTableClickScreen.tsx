/**
 * Jeu Clic sur le Tableau Périodique
 * Affiche le tableau, le nom de l'élément au-dessus, timer, bonnes/mauvaises réponses
 * Options : choix des éléments (14 premiers, importants, tous...)
 * Classement de rapidité
 */
import React, { useState, useCallback, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  useWindowDimensions,
} from 'react-native';
import { useTheme } from '../contexts/ThemeContext';
import { GameCard } from '../components/GameCard';
import {
  PERIODIC_TABLE_FULL,
  getElementsByPreset,
  type PeriodicElementFull,
  type ElementFilterPreset,
} from '../data/periodicTableFull';
import { addRanking, getRankings, type RankingEntry } from '../services/periodicTableRanking';

const PRESETS: { id: ElementFilterPreset; label: string }[] = [
  { id: 'first14', label: '14 premiers éléments' },
  { id: 'first20', label: '20 premiers éléments' },
  { id: 'first36', label: '36 premiers éléments' },
  { id: 'first54', label: '54 premiers éléments' },
  { id: 'important', label: 'Éléments importants (médical)' },
  { id: 'main_only', label: 'Tableau principal (sans Ln/An)' },
  { id: 'all', label: 'Tous les éléments (118)' },
];


function shuffle<T>(arr: T[]): T[] {
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

// Grille : map (xpos,ypos) -> element
const GRID_MAP = new Map<string, PeriodicElementFull>();
PERIODIC_TABLE_FULL.forEach((e) => GRID_MAP.set(`${e.xpos},${e.ypos}`, e));

const COLS = 18;
const ROWS = 9;
const GAP = 1;
const HORIZONTAL_PADDING = 12;
const HEADER_HEIGHT = 44;
const QUESTION_HEIGHT = 72;

export function PeriodicTableClickScreen() {
  const { theme } = useTheme();
  const { width, height } = useWindowDimensions();
  const styles = createStyles(theme, width, height);

  const [phase, setPhase] = useState<'settings' | 'playing' | 'results' | 'ranking'>('settings');
  const [preset, setPreset] = useState<ElementFilterPreset>('first14');
  const [elements, setElements] = useState<PeriodicElementFull[]>([]);
  const [queue, setQueue] = useState<PeriodicElementFull[]>([]);
  const [current, setCurrent] = useState<PeriodicElementFull | null>(null);
  const [correct, setCorrect] = useState(0);
  const [wrong, setWrong] = useState(0);
  const [timeMs, setTimeMs] = useState(0);
  const [rankings, setRankings] = useState<RankingEntry[]>([]);

  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const startTimeRef = useRef(0);

  const startGame = useCallback(() => {
    const list = getElementsByPreset(preset);
    if (list.length === 0) return;
    setElements(list);
    setQueue(shuffle(list));
    setCorrect(0);
    setWrong(0);
    setTimeMs(0);
    startTimeRef.current = Date.now();
    setPhase('playing');
    pickNext(shuffle(list));
  }, [preset]);

  const endGame = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    setPhase('results');
    setCurrent(null);
  }, []);

  const pickNext = useCallback(
    (q: PeriodicElementFull[]) => {
      if (q.length === 0) {
        endGame();
        return;
      }
      setCurrent(q[0]);
      setQueue(q.slice(1));
    },
    [endGame]
  );

  useEffect(() => {
    if (phase === 'playing') {
      timerRef.current = setInterval(() => {
        setTimeMs(Date.now() - startTimeRef.current);
      }, 100);
      return () => {
        if (timerRef.current) clearInterval(timerRef.current);
      };
    }
  }, [phase]);

  const handleCellPress = useCallback(
    (elem: PeriodicElementFull | null) => {
      if (phase !== 'playing' || !current || !elem) return;
      const nextQueue = queue.slice(1);
      setQueue(nextQueue);
      if (elem.number === current.number) {
        setCorrect((c) => c + 1);
      } else {
        setWrong((w) => w + 1);
      }
      if (nextQueue.length === 0) {
        endGame();
      } else {
        setCurrent(nextQueue[0]);
      }
    },
    [phase, current, queue, endGame]
  );

  const handleSaveRanking = useCallback(async () => {
    await addRanking({
      correct,
      wrong,
      total: correct + wrong,
      timeMs,
      preset,
      date: new Date().toISOString(),
    });
    setPhase('ranking');
    loadRankings();
  }, [correct, wrong, timeMs, preset]);

  const loadRankings = useCallback(async () => {
    const list = await getRankings(preset);
    setRankings(list);
  }, [preset]);

  const formatTime = (ms: number) => {
    const s = Math.floor(ms / 1000);
    const m = Math.floor(s / 60);
    return `${m}:${(s % 60).toString().padStart(2, '0')}.${Math.floor((ms % 1000) / 100)}`;
  };

  const gameBg = theme.colors.gameBg ?? theme.colors.background;

  if (phase === 'settings') {
    return (
      <ScrollView style={[styles.container, { backgroundColor: gameBg }]}>
        <View style={styles.settings}>
          <Text style={[styles.title, { color: theme.colors.text }]}>Paramètres du jeu</Text>
          <Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>
            Choisis les éléments à réviser
          </Text>

          <Text style={[styles.sectionLabel, { color: theme.colors.text }]}>Éléments</Text>
          {PRESETS.map((p) => (
            <TouchableOpacity
              key={p.id}
              style={[styles.presetBtn, preset === p.id && styles.presetBtnActive]}
              onPress={() => setPreset(p.id)}
            >
              <Text style={[styles.presetText, preset === p.id && styles.presetTextActive]}>
                {p.label}
              </Text>
            </TouchableOpacity>
          ))}

          <TouchableOpacity style={styles.startBtn} onPress={startGame}>
            <Text style={styles.startBtnText}>Commencer</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.rankingBtn, { borderColor: theme.colors.border }]}
            onPress={() => {
              setPhase('ranking');
              loadRankings();
            }}
          >
            <Text style={[styles.rankingBtnText, { color: theme.colors.text }]}>
              Voir le classement
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    );
  }

  if (phase === 'ranking') {
    return (
      <ScrollView style={[styles.container, { backgroundColor: gameBg }]}>
        <View style={styles.ranking}>
          <Text style={[styles.title, { color: theme.colors.text }]}>Classement</Text>
          <Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>
            Plus rapide = meilleur
          </Text>
          {rankings.length === 0 ? (
            <Text style={[styles.emptyRanking, { color: theme.colors.textSecondary }]}>
              Aucun score enregistré
            </Text>
          ) : (
            rankings.map((r, i) => (
              <View key={r.id} style={[styles.rankRow, { borderColor: theme.colors.border }]}>
                <Text style={[styles.rankPos, { color: theme.colors.text }]}>{i + 1}</Text>
                <Text style={[styles.rankScore, { color: theme.colors.text }]}>
                  {r.correct}/{r.total} en {formatTime(r.timeMs)}
                </Text>
              </View>
            ))
          )}
          <TouchableOpacity
            style={[styles.backBtn, { borderColor: theme.colors.border }]}
            onPress={() => setPhase('settings')}
          >
            <Text style={[styles.backBtnText, { color: theme.colors.text }]}>Retour</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    );
  }

  if (phase === 'results') {
    const total = correct + wrong;
    return (
      <View style={[styles.container, styles.results, { backgroundColor: gameBg }]}>
        <Text style={[styles.title, { color: theme.colors.text }]}>Résultats</Text>
        <Text style={[styles.resultScore, { color: theme.colors.primary }]}>
          {correct} bonnes / {wrong} mauvaises
        </Text>
        <Text style={[styles.resultTime, { color: theme.colors.text }]}>
          Temps : {formatTime(timeMs)}
        </Text>
        <View style={styles.resultActions}>
          <TouchableOpacity style={styles.saveBtn} onPress={handleSaveRanking}>
            <Text style={styles.saveBtnText}>Enregistrer au classement</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.newGameBtn, { borderColor: theme.colors.border }]}
            onPress={() => setPhase('settings')}
          >
            <Text style={[styles.newGameBtnText, { color: theme.colors.text }]}>Nouvelle partie</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  // phase === 'playing'
  const elementIds = new Set(elements.map((e) => e.number));
  const isLandscape = width > height;

  return (
    <View style={[styles.container, { backgroundColor: gameBg }]}>
      <View style={[styles.gameHeader, isLandscape && styles.gameHeaderLandscape]}>
        <Text style={[styles.timer, { color: theme.colors.primary }]}>{formatTime(timeMs)}</Text>
        {current && isLandscape ? (
          <Text style={[styles.questionTextInline, { color: theme.colors.text }]} numberOfLines={1}>
            {current.name}
          </Text>
        ) : null}
        <Text style={[styles.score, { color: theme.colors.text }]}>
          ✓ {correct}  ✗ {wrong}
        </Text>
      </View>

      {current && !isLandscape && (
        <GameCard variant="question" style={styles.questionBox}>
          <Text style={[styles.questionText, { color: theme.colors.text }]}>
            {current.name}
          </Text>
          <Text style={[styles.questionHint, { color: theme.colors.textSecondary }]}>
            Clique sur l'élément correspondant
          </Text>
        </GameCard>
      )}

      <View style={styles.tableWrapper}>
        <View style={styles.tableInner}>
        {Array.from({ length: ROWS }, (_, row) => (
            <View key={row} style={styles.tableRow}>
              {Array.from({ length: COLS }, (_, col) => {
                const x = col + 1;
                const y = row + 1;
                const elem = GRID_MAP.get(`${x},${y}`);
                const isInGame = elem && elementIds.has(elem.number);
                if (!elem) return <View key={`${x}-${y}`} style={styles.cellEmpty} />;
                return (
                  <TouchableOpacity
                    key={`${x}-${y}`}
                    style={[
                      styles.cell,
                      { backgroundColor: isInGame ? theme.colors.surface : theme.colors.surfaceMuted },
                      { borderColor: theme.colors.border },
                    ]}
                    onPress={() => handleCellPress(elem)}
                    disabled={!isInGame}
                    activeOpacity={0.7}
                  >
                    <Text
                      style={[
                        styles.cellNumber,
                        { color: isInGame ? theme.colors.textSecondary : theme.colors.textMuted },
                      ]}
                      numberOfLines={1}
                    >
                      {elem.number}
                    </Text>
                    <Text
                      style={[
                        styles.cellSymbol,
                        { color: isInGame ? theme.colors.text : theme.colors.textMuted },
                      ]}
                      numberOfLines={1}
                    >
                      {elem.symbol}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          ))}
        </View>
      </View>
    </View>
  );
}

function createStyles(theme: { colors: Record<string, string> }, width: number, height: number) {
  const isLandscape = width > height;
  const headerH = isLandscape ? 40 : HEADER_HEIGHT;
  const questionH = isLandscape ? 0 : QUESTION_HEIGHT;
  const availableWidth = width - HORIZONTAL_PADDING * 2;
  const availableHeight = height - headerH - questionH - 16;
  const cellSizeFromWidth = Math.floor((availableWidth - GAP * (COLS - 1)) / COLS);
  const cellSizeFromHeight = Math.floor((availableHeight - GAP * (ROWS - 1)) / ROWS);
  const cellSize = Math.max(12, Math.min(cellSizeFromWidth, cellSizeFromHeight));
  return StyleSheet.create({
    container: { flex: 1 },
    settings: { padding: 24, paddingBottom: 48 },
    title: { fontSize: 24, fontWeight: '700' },
    subtitle: { fontSize: 16, marginTop: 8 },
    sectionLabel: { fontSize: 16, fontWeight: '600', marginTop: 16 },
    presetBtn: {
      padding: 14,
      borderRadius: 12,
      backgroundColor: theme.colors.surfaceMuted,
      marginTop: 8,
    },
    presetBtnActive: { backgroundColor: theme.colors.primary },
    presetText: { fontSize: 16, color: theme.colors.textSecondary },
    presetTextActive: { color: theme.colors.buttonText },
    startBtn: {
      marginTop: 32,
      padding: 16,
      borderRadius: 12,
      backgroundColor: theme.colors.primary,
      alignItems: 'center',
    },
    startBtnText: { fontSize: 18, fontWeight: '600', color: theme.colors.buttonText },
    rankingBtn: {
      marginTop: 16,
      padding: 14,
      borderRadius: 12,
      borderWidth: 2,
      alignItems: 'center',
    },
    rankingBtnText: { fontSize: 16 },
    gameHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingHorizontal: 16,
      paddingVertical: 10,
      minHeight: HEADER_HEIGHT,
    },
    gameHeaderLandscape: {
      minHeight: 40,
      paddingVertical: 6,
    },
    questionTextInline: {
      flex: 1,
      fontSize: 18,
      fontWeight: '700',
      textAlign: 'center',
      marginHorizontal: 12,
    },
    timer: { fontSize: 18, fontWeight: '700' },
    score: { fontSize: 16, fontWeight: '600' },
    questionBox: {
      marginHorizontal: 16,
      marginBottom: 8,
      paddingVertical: 12,
      paddingHorizontal: 16,
      borderRadius: 12,
      alignItems: 'center',
      minHeight: QUESTION_HEIGHT - 16,
    },
    questionText: { fontSize: 22, fontWeight: '700' },
    questionHint: { fontSize: 11, marginTop: 2 },
    tableWrapper: {
      flex: 1,
      width: '100%',
      paddingHorizontal: HORIZONTAL_PADDING,
      paddingVertical: 8,
      justifyContent: 'center',
      alignItems: 'center',
      alignSelf: 'stretch',
    },
    tableInner: {
      borderRadius: 8,
      padding: 6,
      backgroundColor: theme.colors.surface,
      borderWidth: 1,
      borderColor: theme.colors.border,
      alignSelf: 'center',
    },
    tableRow: { flexDirection: 'row', flexWrap: 'nowrap', marginBottom: GAP },
    cell: {
      width: cellSize,
      height: cellSize,
      marginRight: GAP,
      borderWidth: 1,
      borderRadius: 4,
      justifyContent: 'center',
      alignItems: 'center',
      overflow: 'hidden',
    },
    cellEmpty: { width: cellSize, height: cellSize, marginRight: GAP },
    cellNumber: {
      fontSize: Math.max(6, Math.min(10, cellSize * 0.35)),
      position: 'absolute',
      top: 1,
      left: 2,
      fontWeight: '700',
    },
    cellSymbol: {
      fontSize: Math.max(8, Math.min(14, cellSize * 0.5)),
      fontWeight: '800',
    },
    results: { padding: 24, justifyContent: 'center' },
    resultScore: { fontSize: 28, fontWeight: '700', marginTop: 24, textAlign: 'center' },
    resultTime: { fontSize: 18, marginTop: 12, textAlign: 'center' },
    resultActions: { marginTop: 32, gap: 12 },
    saveBtn: {
      padding: 16,
      borderRadius: 12,
      backgroundColor: theme.colors.primary,
      alignItems: 'center',
    },
    saveBtnText: { fontSize: 16, fontWeight: '600', color: theme.colors.buttonText },
    newGameBtn: {
      padding: 14,
      borderRadius: 12,
      borderWidth: 2,
      alignItems: 'center',
    },
    newGameBtnText: { fontSize: 16 },
    ranking: { padding: 24, paddingBottom: 48 },
    emptyRanking: { marginTop: 24, textAlign: 'center', fontSize: 16 },
    rankRow: {
      flexDirection: 'row',
      alignItems: 'center',
      padding: 12,
      borderBottomWidth: 1,
      marginTop: 4,
    },
    rankPos: { width: 32, fontWeight: '700', fontSize: 18 },
    rankScore: { flex: 1, fontSize: 16 },
    backBtn: {
      marginTop: 24,
      padding: 14,
      borderRadius: 12,
      borderWidth: 2,
      alignItems: 'center',
    },
    backBtnText: { fontSize: 16 },
  });
}
