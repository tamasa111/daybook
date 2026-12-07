import { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  SectionList,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { Button } from '../components/Button';
import { EntryCard } from '../components/EntryCard';
import { SearchField } from '../components/SearchField';
import { computeStats, filterEntries, groupByMonth } from '../lib/entries';
import { useTheme } from '../lib/theme';
import { Entry, MOODS, Mood } from '../lib/types';

interface Props {
  entries: Entry[];
  isLoading: boolean;
  selectedId?: string | null;
  onSelect: (id: string) => void;
  onNew: () => void;
  onLoadSamples: () => void;
  /** Sidebar layout: the main panel already invites a first entry. */
  compact?: boolean;
}

function longToday(): string {
  return new Intl.DateTimeFormat(undefined, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(new Date());
}

export function DiaryListScreen({
  entries,
  isLoading,
  selectedId,
  onSelect,
  onNew,
  onLoadSamples,
  compact = false,
}: Props) {
  const theme = useTheme();
  const [query, setQuery] = useState('');
  const [mood, setMood] = useState<Mood | null>(null);

  const stats = useMemo(() => computeStats(entries), [entries]);
  const filtered = useMemo(() => filterEntries(entries, { query, mood }), [entries, query, mood]);
  const sections = useMemo(
    () => groupByMonth(filtered).map((group) => ({ key: group.key, title: group.label, data: group.entries })),
    [filtered],
  );
  const isFiltering = query.trim().length > 0 || mood !== null;

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={styles.header}>
        <View style={styles.brandRow}>
          <View style={styles.brandText}>
            <Text style={[styles.brand, { color: theme.text, fontFamily: theme.fonts.serif }]}>
              Daybook
            </Text>
            <Text style={[styles.tagline, { color: theme.textMuted }]}>{longToday()}</Text>
          </View>
          <Button label="+ New entry" size="sm" onPress={onNew} accessibilityLabel="New entry" />
        </View>

        <View style={styles.statsRow}>
          <Stat value={String(stats.streak)} label="day streak" theme={theme} />
          <Stat value={String(stats.total)} label={stats.total === 1 ? 'entry' : 'entries'} theme={theme} />
          <Stat value={stats.words.toLocaleString()} label="words" theme={theme} />
        </View>

        <SearchField value={query} onChange={setQuery} />

        <View style={styles.filterRow} accessibilityLabel="Filter by mood">
          <FilterChip
            label="All"
            active={mood === null}
            onPress={() => setMood(null)}
            theme={theme}
          />
          {MOODS.map((option) => (
            <FilterChip
              key={option.id}
              label={`${option.emoji} ${option.label}`}
              active={mood === option.id}
              onPress={() => setMood(mood === option.id ? null : option.id)}
              theme={theme}
            />
          ))}
        </View>
      </View>

      {isLoading ? (
        <View style={styles.center}>
          <ActivityIndicator color={theme.accent} />
        </View>
      ) : (
        <SectionList
          sections={sections}
          keyExtractor={(item) => item.id}
          stickySectionHeadersEnabled={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.listContent}
          ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
          SectionSeparatorComponent={() => <View style={{ height: 10 }} />}
          renderSectionHeader={({ section }) => (
            <Text style={[styles.sectionTitle, { color: theme.textMuted }]}>
              {section.title}
            </Text>
          )}
          renderItem={({ item }) => (
            <EntryCard entry={item} onPress={() => onSelect(item.id)} selected={item.id === selectedId} />
          )}
          ListEmptyComponent={
            entries.length === 0 ? (
              <View style={compact ? styles.emptyCompact : styles.empty}>
                <Text
                  style={[
                    compact ? styles.emptyCompactTitle : styles.emptyTitle,
                    { color: theme.text, fontFamily: theme.fonts.serif },
                  ]}
                >
                  {compact ? 'No entries yet' : 'Your first page is blank'}
                </Text>
                {compact ? null : (
                  <>
                    <Text style={[styles.emptyBody, { color: theme.textMuted }]}>
                      Write a few lines about today — how it felt, what you noticed, what you want
                      to remember. Everything stays on this device.
                    </Text>
                    <View style={styles.emptyActions}>
                      <Button label="Write today's entry" onPress={onNew} />
                      <Button label="Add sample entries" variant="secondary" onPress={onLoadSamples} />
                    </View>
                  </>
                )}
              </View>
            ) : (
              <View style={styles.empty}>
                <Text style={[styles.emptyTitle, { color: theme.text, fontFamily: theme.fonts.serif }]}>
                  Nothing matches
                </Text>
                <Text style={[styles.emptyBody, { color: theme.textMuted }]}>
                  {isFiltering
                    ? 'Try a different word, or clear the mood filter.'
                    : 'No entries yet on this device.'}
                </Text>
                {isFiltering ? (
                  <Button
                    label="Clear filters"
                    variant="secondary"
                    onPress={() => {
                      setQuery('');
                      setMood(null);
                    }}
                  />
                ) : null}
              </View>
            )
          }
        />
      )}
    </View>
  );
}

function Stat({
  value,
  label,
  theme,
}: {
  value: string;
  label: string;
  theme: ReturnType<typeof useTheme>;
}) {
  return (
    <View style={[styles.stat, { backgroundColor: theme.surface, borderColor: theme.border }]}>
      <Text style={[styles.statValue, { color: theme.text }]}>{value}</Text>
      <Text style={[styles.statLabel, { color: theme.textMuted }]}>{label}</Text>
    </View>
  );
}

function FilterChip({
  label,
  active,
  onPress,
  theme,
}: {
  label: string;
  active: boolean;
  onPress: () => void;
  theme: ReturnType<typeof useTheme>;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      onPress={onPress}
      style={({ pressed }) => [
        styles.filterChip,
        {
          backgroundColor: active ? theme.accent : theme.surface,
          borderColor: active ? theme.accent : theme.border,
          opacity: pressed ? 0.75 : 1,
          cursor: 'pointer',
        },
      ]}
    >
      <Text
        style={[
          styles.filterLabel,
          { color: active ? theme.onAccent : theme.textMuted, fontWeight: active ? '600' : '500' },
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: 20, paddingTop: 18, paddingBottom: 14, gap: 14 },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  brandText: { flex: 1, gap: 2 },
  brand: { fontSize: 30, fontWeight: '700', letterSpacing: -0.4 },
  tagline: { fontSize: 12.5 },
  statsRow: { flexDirection: 'row', gap: 8 },
  stat: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 10,
    paddingVertical: 8,
    paddingHorizontal: 10,
    gap: 1,
  },
  statValue: { fontSize: 17, fontWeight: '700' },
  statLabel: { fontSize: 11 },
  filterRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, paddingVertical: 2 },
  filterChip: {
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 6,
    minHeight: 32,
    justifyContent: 'center',
  },
  filterLabel: { fontSize: 12.5 },
  listContent: { paddingHorizontal: 20, paddingBottom: 36, paddingTop: 4 },
  sectionTitle: {
    fontSize: 11,
    letterSpacing: 1.4,
    fontWeight: '700',
    textTransform: 'uppercase',
    marginTop: 12,
    marginBottom: 8,
  },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  empty: {
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 24,
    paddingTop: 48,
    paddingBottom: 24,
  },
  emptyTitle: { fontSize: 24, fontWeight: '700', textAlign: 'center' },
  emptyCompact: { alignItems: 'center', paddingTop: 28, paddingHorizontal: 16 },
  emptyCompactTitle: { fontSize: 18, fontWeight: '700', textAlign: 'center' },
  emptyBody: { fontSize: 14, lineHeight: 21, textAlign: 'center', maxWidth: 420 },
  emptyActions: { gap: 8, marginTop: 8, alignItems: 'center' },
});
