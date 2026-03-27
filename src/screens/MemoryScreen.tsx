/**
 * Memory - Paires molécule ↔ nom
 * Style premium, grille de cartes
 */
import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import { useTheme } from '../contexts/ThemeContext';
import { MEMORY_PAIRS, MEMORY_CATEGORIES, type MemoryCategory } from '../data/memoryData';

const { width } = Dimensions.get('window');
const COLS = 4;
const PAIRS_COUNT = 8;

function shuffle<T>(arr: T[]): T[] {
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

interface MemoryCard {
  id: string;
  value: string;
  pairId: string;
  showA: boolean;
}

function buildCards(category: MemoryCategory): MemoryCard[] {
  const pairs = shuffle(
    MEMORY_PAIRS.filter((p) => p.categorie === category)
  ).slice(0, PAIRS_COUNT);
  const cards: MemoryCard[] = [];
  pairs.forEach((p, i) => {
    cards.push({ id: `a-${i}`, value: p.itemA, pairId: p.id, showA: true });
    cards.push({ id: `b-${i}`, value: p.itemB, pairId: p.id, showA: false });
  });
  return shuffle(cards);
}

export function MemoryScreen() {
  const { theme } = useTheme();
  const styles = createStyles(theme);
  const gameBg = theme.colors.gameBg ?? theme.colors.background;

  const [phase, setPhase] = useState<'category' | 'playing' | 'results'>('category');
  const [category, setCategory] = useState<MemoryCategory | null>(null);
  const [cards, setCards] = useState<MemoryCard[]>([]);
  const [flipped, setFlipped] = useState<number[]>([]);
  const [matched, setMatched] = useState<Set<string>>(new Set());
  const [moves, setMoves] = useState(0);
  const [lock, setLock] = useState(false);

  const startGame = useCallback((cat: MemoryCategory) => {
    setCategory(cat);
    setCards(buildCards(cat));
    setFlipped([]);
    setMatched(new Set());
    setMoves(0);
    setPhase('playing');
  }, []);

  const handleCardPress = useCallback(
    (index: number) => {
      if (lock || flipped.includes(index) || matched.has(cards[index].pairId)) return;
      const newFlipped = [...flipped, index];

      if (newFlipped.length === 2) {
        setFlipped(newFlipped);
        setLock(true);
        setMoves((m) => m + 1);
        const [i1, i2] = newFlipped;
        const match = cards[i1].pairId === cards[i2].pairId;
        if (match) {
          setMatched((m) => {
            const next = new Set([...m, cards[i1].pairId]);
            if (next.size === PAIRS_COUNT) {
              setTimeout(() => setPhase('results'), 400);
            }
            return next;
          });
          setFlipped([]);
          setLock(false);
        } else {
          setTimeout(() => {
            setFlipped([]);
            setLock(false);
          }, 800);
        }
      } else {
        setFlipped(newFlipped);
      }
    },
    [cards, flipped, matched, lock]
  );

  if (phase === 'category') {
    return (
      <ScrollView style={[styles.container, { backgroundColor: gameBg }]} contentContainerStyle={styles.startContent}>
        <Animated.View entering={FadeInDown.delay(100).springify()} style={styles.heroCard}>
          <LinearGradient
            colors={['#F59E0B', '#D97706']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.heroGradient}
          >
            <Text style={styles.heroIcon}>🧠</Text>
            <Text style={styles.heroTitle}>Memory</Text>
            <Text style={styles.heroSubtitle}>Retrouve les paires</Text>
          </LinearGradient>
        </Animated.View>
        <Text style={[styles.desc, { color: theme.colors.textSecondary }]}>
          Choisis une catégorie et retrouve les paires molécule ↔ nom
        </Text>
        {MEMORY_CATEGORIES.map((cat) => (
          <TouchableOpacity
            key={cat.id}
            style={[styles.categoryBtn, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}
            onPress={() => startGame(cat.id)}
          >
            <Text style={styles.categoryIcon}>{cat.icon}</Text>
            <Text style={[styles.categoryLabel, { color: theme.colors.text }]}>{cat.label}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    );
  }

  if (phase === 'results') {
    return (
      <View style={[styles.container, styles.results, { backgroundColor: gameBg }]}>
        <Animated.View entering={FadeIn.duration(400)} style={styles.resultCard}>
          <Text style={[styles.resultTitle, { color: theme.colors.text }]}>Bravo !</Text>
          <Text style={[styles.resultSubtitle, { color: theme.colors.textSecondary }]}>
            Toutes les paires trouvées
          </Text>
          <View style={styles.movesBadge}>
            <Text style={[styles.movesValue, { color: theme.colors.primary }]}>{moves}</Text>
            <Text style={[styles.movesLabel, { color: theme.colors.textSecondary }]}>coups</Text>
          </View>
          <TouchableOpacity onPress={() => setPhase('category')} style={[styles.retryBtn, { borderColor: theme.colors.border }]}>
            <Text style={[styles.retryText, { color: theme.colors.text }]}>Nouvelle partie</Text>
          </TouchableOpacity>
        </Animated.View>
      </View>
    );
  }

  const cellSize = Math.floor((width - 48) / COLS) - 8;

  return (
    <View style={[styles.container, { backgroundColor: gameBg }]}>
      <View style={styles.header}>
        <Text style={[styles.movesText, { color: theme.colors.textSecondary }]}>
          {moves} coups
        </Text>
        <Text style={[styles.pairsText, { color: theme.colors.primary }]}>
          {matched.size}/{PAIRS_COUNT} paires
        </Text>
      </View>

      <View style={styles.grid}>
        {cards.map((card, index) => {
          const isFlipped = flipped.includes(index) || matched.has(card.pairId);
          return (
            <TouchableOpacity
              key={card.id}
              style={[styles.card, { width: cellSize, height: cellSize * 1.2 }]}
              onPress={() => handleCardPress(index)}
              activeOpacity={0.8}
            >
              <View
                style={[
                  styles.cardInner,
                  { width: cellSize - 4, height: cellSize * 1.2 - 4 },
                  isFlipped ? styles.cardFlipped : styles.cardHidden,
                ]}
              >
                {isFlipped ? (
                  <Text style={[styles.cardText, { color: theme.colors.text }]} numberOfLines={2}>
                    {card.value}
                  </Text>
                ) : (
                  <Text style={styles.cardBack}>?</Text>
                )}
              </View>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

function createStyles(theme: { colors: Record<string, string> }) {
  return StyleSheet.create({
    container: { flex: 1 },
    startContent: { padding: 24, paddingBottom: 48 },
    heroCard: { borderRadius: 20, overflow: 'hidden', marginBottom: 24 },
    heroGradient: { padding: 32, alignItems: 'center' },
    heroIcon: { fontSize: 56, marginBottom: 8 },
    heroTitle: { fontSize: 28, fontWeight: '800', color: '#fff' },
    heroSubtitle: { fontSize: 16, color: 'rgba(255,255,255,0.9)' },
    desc: { fontSize: 16, lineHeight: 24, marginBottom: 24 },
    categoryBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      padding: 16,
      borderRadius: 14,
      marginBottom: 12,
      borderWidth: 2,
    },
    categoryIcon: { fontSize: 28, marginRight: 16 },
    categoryLabel: { fontSize: 18, fontWeight: '600' },
    header: { flexDirection: 'row', justifyContent: 'space-between', padding: 16 },
    movesText: { fontSize: 16 },
    pairsText: { fontSize: 18, fontWeight: '700' },
    grid: {
      flex: 1,
      flexDirection: 'row',
      flexWrap: 'wrap',
      padding: 16,
      gap: 8,
      justifyContent: 'center',
    },
    card: {
      borderRadius: 12,
      padding: 2,
    },
    cardInner: {
      borderRadius: 10,
      justifyContent: 'center',
      alignItems: 'center',
    },
    cardHidden: {
      backgroundColor: theme.colors.primary,
    },
    cardFlipped: {
      backgroundColor: theme.colors.surface,
      borderWidth: 2,
      borderColor: theme.colors.border,
    },
    cardBack: { fontSize: 24, fontWeight: '800', color: '#fff' },
    cardText: { fontSize: 12, fontWeight: '600', textAlign: 'center' },
    results: { justifyContent: 'center', alignItems: 'center' },
    resultCard: { alignItems: 'center', padding: 32 },
    resultTitle: { fontSize: 28, fontWeight: '800', marginBottom: 8 },
    resultSubtitle: { fontSize: 16, marginBottom: 24 },
    movesBadge: {
      padding: 24,
      borderRadius: 16,
      backgroundColor: theme.colors.surface,
      marginBottom: 32,
      minWidth: 120,
      alignItems: 'center',
    },
    movesValue: { fontSize: 36, fontWeight: '800' },
    movesLabel: { fontSize: 14 },
    retryBtn: { padding: 16, borderRadius: 12, borderWidth: 2, minWidth: 160, alignItems: 'center' },
    retryText: { fontSize: 16, fontWeight: '600' },
  });
}
