import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useTheme } from '../lib/theme';
import { MOODS, Mood } from '../lib/types';

interface Props {
  value: Mood | null;
  onChange: (mood: Mood | null) => void;
  label?: string;
}

export function MoodPicker({ value, onChange, label = 'Mood' }: Props) {
  const theme = useTheme();
  const [hovered, setHovered] = useState<Mood | null>(null);

  return (
    <View style={styles.wrapper}>
      <Text style={[styles.label, { color: theme.textMuted }]}>{label.toUpperCase()}</Text>
      <View style={styles.row} accessibilityRole="radiogroup" accessibilityLabel="Mood">
        {MOODS.map((mood) => {
          const selected = value === mood.id;
          const active = selected || hovered === mood.id;
          return (
            <Pressable
              key={mood.id}
              accessibilityRole="radio"
              accessibilityState={{ selected, checked: selected }}
              accessibilityLabel={mood.label}
              onPress={() => onChange(selected ? null : mood.id)}
              onHoverIn={() => setHovered(mood.id)}
              onHoverOut={() => setHovered(null)}
              style={({ pressed }) => [
                styles.chip,
                {
                  backgroundColor: selected ? `${mood.color}1F` : active ? theme.surfaceAlt : 'transparent',
                  borderColor: selected ? mood.color : theme.border,
                  opacity: pressed ? 0.7 : 1,
                  cursor: 'pointer',
                },
              ]}
            >
              <Text style={styles.emoji}>{mood.emoji}</Text>
              <Text
                style={[
                  styles.chipLabel,
                  { color: selected ? theme.text : theme.textMuted, fontWeight: selected ? '700' : '500' },
                ]}
              >
                {mood.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { gap: 8 },
  label: {
    fontSize: 11,
    letterSpacing: 1.2,
    fontWeight: '600',
  },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 7,
    minHeight: 38,
  },
  emoji: { fontSize: 15 },
  chipLabel: { fontSize: 13 },
});
