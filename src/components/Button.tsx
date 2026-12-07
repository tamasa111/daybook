import { useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  ViewStyle,
} from 'react-native';

import { useTheme } from '../lib/theme';

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger';

interface Props {
  label: string;
  onPress: () => void;
  variant?: Variant;
  size?: 'sm' | 'md';
  disabled?: boolean;
  busy?: boolean;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
}

export function Button({
  label,
  onPress,
  variant = 'primary',
  size = 'md',
  disabled = false,
  busy = false,
  accessibilityLabel,
  style,
}: Props) {
  const theme = useTheme();
  const [hovered, setHovered] = useState(false);

  const palette: Record<Variant, { background: string; text: string; border: string }> = {
    primary: {
      background: theme.accent,
      text: theme.onAccent,
      border: theme.accent,
    },
    secondary: {
      background: hovered ? theme.surfaceAlt : theme.surface,
      text: theme.text,
      border: theme.border,
    },
    ghost: {
      background: hovered ? theme.surfaceAlt : 'transparent',
      text: theme.textMuted,
      border: 'transparent',
    },
    danger: {
      background: 'transparent',
      text: theme.danger,
      border: 'transparent',
    },
  };
  const colors = palette[variant];
  const isDisabled = disabled || busy;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ disabled: isDisabled, busy }}
      disabled={isDisabled}
      onPress={onPress}
      onHoverIn={() => setHovered(true)}
      onHoverOut={() => setHovered(false)}
      style={({ pressed }) => [
        styles.base,
        size === 'sm' ? styles.sm : styles.md,
        {
          backgroundColor: colors.background,
          borderColor: colors.border,
          opacity: isDisabled ? 0.45 : pressed ? 0.75 : 1,
          cursor: isDisabled ? 'auto' : 'pointer',
        },
        style,
      ]}
    >
      {busy ? (
        <ActivityIndicator size="small" color={colors.text} />
      ) : (
        <Text style={[styles.label, { color: colors.text, fontSize: size === 'sm' ? 13 : 15 }]}>
          {label}
        </Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 10,
    borderWidth: 1,
  },
  sm: { paddingHorizontal: 12, paddingVertical: 7, minHeight: 34 },
  md: { paddingHorizontal: 18, paddingVertical: 11, minHeight: 44 },
  label: {
    fontWeight: '600',
    letterSpacing: 0.2,
  },
});
