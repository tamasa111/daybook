import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { dateParts, deriveTitle, excerpt, formatDateLabel, moodMeta, wordCount } from '../lib/entries';
import { useTheme } from '../lib/theme';
import { Entry } from '../lib/types';

interface Props {
  entry: Entry;
  onPress: () => void;
  selected?: boolean;
}

export function EntryCard({ entry, onPress, selected = false }: Props) {
  const theme = useTheme();
  const [hovered, setHovered] = useState(false);
  const mood = moodMeta(entry.mood);
  const parts = dateParts(entry.date);
  const preview = excerpt(entry.body, 150);
  const words = wordCount(entry.body);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${deriveTitle(entry)}, ${formatDateLabel(entry.date)}`}
      accessibilityState={{ selected }}
      onPress={onPress}
      onHoverIn={() => setHovered(true)}
      onHoverOut={() => setHovered(false)}
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: selected ? theme.accentSoft : theme.surface,
          borderColor: selected ? theme.accent : theme.border,
          opacity: pressed ? 0.8 : 1,
          cursor: 'pointer',
          transform: [{ translateY: hovered && !selected ? -1 : 0 }],
          shadowOpacity: hovered ? 0.12 : 0.06,
        },
      ]}
    >
      <View style={[styles.dateBadge, { backgroundColor: theme.surfaceAlt, borderColor: theme.border }]}>
        <Text style={[styles.day, { color: theme.text }]}>{parts.day}</Text>
        <Text style={[styles.month, { color: theme.textMuted }]}>{parts.monthShort}</Text>
      </View>

      <View style={styles.content}>
        <View style={styles.titleRow}>
          <Text style={[styles.title, { color: theme.text }]} numberOfLines={1}>
            {deriveTitle(entry)}
          </Text>
          {mood ? (
            <Text style={styles.mood} accessibilityLabel={`Mood: ${mood.label}`}>
              {mood.emoji}
            </Text>
          ) : null}
        </View>

        {preview ? (
          <Text style={[styles.preview, { color: theme.textMuted }]} numberOfLines={2}>
            {preview}
          </Text>
        ) : (
          <Text style={[styles.preview, { color: theme.textMuted, fontStyle: 'italic' }]}>
            No words yet — just a page waiting.
          </Text>
        )}

        <View style={styles.metaRow}>
          <Text style={[styles.meta, { color: theme.textMuted }]}>
            {formatDateLabel(entry.date)} · {words} {words === 1 ? 'word' : 'words'}
          </Text>
          {entry.tags.slice(0, 3).map((tag) => (
            <Text
              key={tag}
              style={[styles.tag, { color: theme.accent, backgroundColor: theme.accentSoft }]}
              numberOfLines={1}
            >
              #{tag}
            </Text>
          ))}
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    gap: 14,
    borderWidth: 1,
    borderRadius: 14,
    padding: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 8,
    elevation: 2,
  },
  dateBadge: {
    width: 46,
    height: 52,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  day: {
    fontSize: 19,
    fontWeight: '700',
    lineHeight: 22,
  },
  month: {
    fontSize: 10,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  content: { flex: 1, gap: 5 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  title: {
    flex: 1,
    fontSize: 17,
    fontWeight: '600',
    letterSpacing: 0.1,
  },
  mood: { fontSize: 17 },
  preview: {
    fontSize: 14,
    lineHeight: 20,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 2,
  },
  meta: { fontSize: 12 },
  tag: {
    fontSize: 11,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
    overflow: 'hidden',
    maxWidth: 120,
  },
});
