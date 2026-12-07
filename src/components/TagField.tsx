import { useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';

import { normalizeTags } from '../lib/entries';
import { useTheme } from '../lib/theme';

interface Props {
  tags: string[];
  onChange: (tags: string[]) => void;
}

export function TagField({ tags, onChange }: Props) {
  const theme = useTheme();
  const [text, setText] = useState(tags.join(', '));

  const handleChange = (next: string) => {
    setText(next);
    onChange(normalizeTags(next));
  };

  return (
    <View style={styles.wrapper}>
      <Text style={[styles.label, { color: theme.textMuted }]}>TAGS</Text>
      <TextInput
        value={text}
        onChangeText={handleChange}
        onBlur={() => setText(normalizeTags(text).join(', '))}
        placeholder="morning, work, travel"
        placeholderTextColor={theme.textMuted}
        accessibilityLabel="Tags, separated by commas"
        autoCapitalize="none"
        autoCorrect={false}
        returnKeyType="done"
        style={[
          styles.input,
          {
            color: theme.text,
            backgroundColor: theme.surfaceAlt,
            borderColor: theme.border,
          },
        ]}
      />
      {tags.length > 0 ? (
        <View style={styles.chips}>
          {tags.map((tag) => (
            <Text
              key={tag}
              style={[styles.chip, { color: theme.accent, backgroundColor: theme.accentSoft }]}
            >
              #{tag}
            </Text>
          ))}
        </View>
      ) : (
        <Text style={[styles.hint, { color: theme.textMuted }]}>
          Separate tags with commas. Up to 10.
        </Text>
      )}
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
  input: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    minHeight: 42,
  },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  chip: {
    fontSize: 12,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    overflow: 'hidden',
  },
  hint: { fontSize: 12 },
});
