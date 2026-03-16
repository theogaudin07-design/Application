/**
 * Graphique stats apprentissage - 1j / 1s / 1m / 1an, discret
 */
import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { getStatsByPeriod, type StatsPeriod } from '../services/creatureStats';
import { useTheme } from '../contexts/ThemeContext';

const MAX_BAR_HEIGHT = 64;

const PERIOD_LABELS: Record<StatsPeriod, string> = {
  day: '1j',
  week: '1s',
  month: '1m',
  year: '1an',
};

export function WeeklyStatsChart() {
  const { theme } = useTheme();
  const [period, setPeriod] = useState<StatsPeriod>('week');
  const [data, setData] = useState<Awaited<ReturnType<typeof getStatsByPeriod>>>([]);

  useEffect(() => {
    getStatsByPeriod(period).then(setData);
  }, [period]);

  if (data.length === 0) return null;

  const maxMinutes = Math.max(1, ...data.map((d) => d.minutes));
  const total = data.reduce((s, d) => s + d.minutes, 0);
  const isMonth = period === 'month';
  const barMaxHeight = isMonth ? 88 : MAX_BAR_HEIGHT;
  const barWidth = isMonth ? 26 : 14;

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.surfaceMuted + '40', borderRadius: 12, padding: 12 }]}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: theme.colors.textSecondary, fontSize: 13 }]}>Révisions</Text>
        <View style={styles.periodRow}>
          {(['day', 'week', 'month', 'year'] as const).map((p) => (
            <TouchableOpacity
              key={p}
              style={[styles.periodBtn, period === p && { backgroundColor: theme.colors.primary + '30' }]}
              onPress={() => setPeriod(p)}
            >
              <Text style={[styles.periodText, { color: period === p ? theme.colors.primary : theme.colors.textSecondary }]}>{PERIOD_LABELS[p]}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
      <Text style={[styles.total, { color: theme.colors.primary, fontSize: 18 }]}>{total} min</Text>
      <View style={[styles.chart, { height: barMaxHeight + 24 }]}>
        {data.map((d) => (
          <View key={d.date} style={styles.barWrap}>
            <View
              style={[
                styles.bar,
                {
                  width: barWidth,
                  height: Math.max(3, (d.minutes / maxMinutes) * barMaxHeight),
                  backgroundColor: theme.colors.primary + '99',
                },
              ]}
            />
            <Text style={[styles.barLabel, { color: theme.colors.textMuted }]} numberOfLines={1}>{d.label}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginVertical: 12 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  title: { fontWeight: '500' },
  periodRow: { flexDirection: 'row', gap: 4 },
  periodBtn: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 },
  periodText: { fontSize: 11, fontWeight: '600' },
  total: { fontWeight: '700', marginBottom: 8 },
  chart: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', height: MAX_BAR_HEIGHT + 24 },
  barWrap: { flex: 1, alignItems: 'center', minWidth: 0 },
  bar: {
    width: 14,
    minHeight: 3,
    borderRadius: 3,
    marginBottom: 4,
  },
  barLabel: { fontSize: 9, fontWeight: '500' },
});
