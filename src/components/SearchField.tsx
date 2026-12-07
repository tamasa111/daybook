import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { useTheme } from '../lib/theme';

interface Props {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

export function SearchField({ value, onChange, placeholder = 'Search your days…' }: Props) {
  const theme = useTheme();

  return (
    <View
      style={[
        styles.wrapper,
        { backgroundColor: theme.surface, borderColor: theme.border },
      ]}
    >
      <Text style={[styles.icon, { color: theme.textMuted }]}>⌕</Text>
      <TextInput
        value={value}
        onChangeText={onChange}
        placeholder={placeholder}
        placeholderTextColor={theme.textMuted}
        accessibilityLabel="Search entries"
        autoCapitalize="none"
        autoCorrect={false}
        returnKeyType="search"
        style={[styles.input, { color: theme.text }]}
      />
      {value.length > 0 ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Clear search"
          onPress={() => onChange('')}
          hitSlop={10}
          style={({ pressed }) => [styles.clear, { opacity: pressed ? 0.5 : 1, cursor: 'pointer' }]}
        >
          <Text style={[styles.clearLabel, { color: theme.textMuted }]}>×</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    minHeight: 44,
  },
  icon: { fontSize: 17 },
  input: { flex: 1, fontSize: 14, paddingVertical: 10 },
  clear: { paddingHorizontal: 4, paddingVertical: 2 },
  clearLabel: { fontSize: 20, lineHeight: 22 },
});
