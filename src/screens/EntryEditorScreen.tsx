import { useEffect, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  useWindowDimensions,
} from 'react-native';

import { Button } from '../components/Button';
import { MoodPicker } from '../components/MoodPicker';
import { TagField } from '../components/TagField';
import { formatDateLabel, shiftDateKey, todayKey, wordCount } from '../lib/entries';
import { useTheme } from '../lib/theme';
import { Entry, EntryDraft, Mood } from '../lib/types';
import { SaveState } from '../lib/useDiary';

interface Props {
  entry: Entry;
  saveState: SaveState;
  onChange: (patch: Partial<EntryDraft>) => void;
  onClose: () => void;
  onDelete: () => void;
  onFlush: () => void;
}

const STATUS_TEXT: Record<SaveState, string> = {
  idle: '',
  saving: 'Saving…',
  saved: 'Saved',
  error: 'Not saved',
};

export function EntryEditorScreen({ entry, saveState, onChange, onClose, onDelete, onFlush }: Props) {
  const theme = useTheme();
  const { width } = useWindowDimensions();
  const showShortcutHint = Platform.OS === 'web' && width >= 700;
  const [title, setTitle] = useState(entry.title);
  const [body, setBody] = useState(entry.body);
  const [mood, setMood] = useState<Mood | null>(entry.mood);
  const [tags, setTags] = useState<string[]>(entry.tags);
  const [date, setDate] = useState(entry.date);

  const today = todayKey();
  const canGoForward = date < today;
  const words = wordCount(body);
  const isBlank = !title.trim() && !body.trim() && tags.length === 0 && mood === null;

  const changeTitle = (value: string) => {
    setTitle(value);
    onChange({ title: value });
  };
  const changeBody = (value: string) => {
    setBody(value);
    onChange({ body: value });
  };
  const changeMood = (value: Mood | null) => {
    setMood(value);
    onChange({ mood: value });
  };
  const changeTags = (value: string[]) => {
    setTags(value);
    onChange({ tags: value });
  };
  const stepDate = (delta: number) => {
    const next = shiftDateKey(date, delta);
    if (next > today) return;
    setDate(next);
    onChange({ date: next });
  };

  const confirmDelete = () => {
    if (Platform.OS === 'web') {
      const confirmed =
        typeof window !== 'undefined' && window.confirm('Delete this entry? This cannot be undone.');
      if (confirmed) onDelete();
      return;
    }
    Alert.alert('Delete entry?', 'This cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: onDelete },
    ]);
  };

  useEffect(() => {
    if (Platform.OS !== 'web' || typeof window === 'undefined') return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key === 'Enter') {
        event.preventDefault();
        onFlush();
      } else if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
      }
    };
    // Capture phase: RN Web's TextInput stops keydown propagation, which would hide
    // these shortcuts exactly when the user is typing.
    window.addEventListener('keydown', handleKeyDown, true);
    return () => window.removeEventListener('keydown', handleKeyDown, true);
  }, [onClose, onFlush]);

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={[styles.header, { borderColor: theme.border }]}>
        <Button label="‹ Back" variant="ghost" size="sm" onPress={onClose} accessibilityLabel="Back to entries" />

        <View style={[styles.dateStepper, { borderColor: theme.border, backgroundColor: theme.surface }]}>
          <StepButton label="‹" accessibilityLabel="Previous day" onPress={() => stepDate(-1)} theme={theme} />
          <Text style={[styles.dateLabel, { color: theme.text }]} numberOfLines={1}>
            {formatDateLabel(date, today)}
          </Text>
          <StepButton
            label="›"
            accessibilityLabel="Next day"
            onPress={() => stepDate(1)}
            disabled={!canGoForward}
            theme={theme}
          />
        </View>

        <Button label="Delete" variant="danger" size="sm" onPress={confirmDelete} />
      </View>

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="interactive"
        >
          <TextInput
            value={title}
            onChangeText={changeTitle}
            placeholder="Title (optional)"
            placeholderTextColor={theme.textMuted}
            accessibilityLabel="Entry title"
            autoFocus={isBlank}
            returnKeyType="next"
            style={[styles.titleInput, { color: theme.text, fontFamily: theme.fonts.serif }]}
          />

          <MoodPicker value={mood} onChange={changeMood} label="How did the day feel?" />

          <TagField tags={tags} onChange={changeTags} />

          <View style={[styles.divider, { backgroundColor: theme.border }]} />

          <TextInput
            value={body}
            onChangeText={changeBody}
            placeholder="What happened today? What do you want to remember?"
            placeholderTextColor={theme.textMuted}
            accessibilityLabel="Entry text"
            multiline
            textAlignVertical="top"
            style={[
              styles.bodyInput,
              { color: theme.text, fontFamily: theme.fonts.serif },
            ]}
          />
        </ScrollView>

        <View style={[styles.footer, { borderColor: theme.border }]}>
          <Text style={[styles.footerText, { color: theme.textMuted }]}>
            {words} {words === 1 ? 'word' : 'words'}
          </Text>
          <Text
            style={[
              styles.footerText,
              { color: saveState === 'error' ? theme.danger : theme.textMuted },
            ]}
          >
            {STATUS_TEXT[saveState]}
            {showShortcutHint ? '  ·  ⌘/Ctrl + Enter to save now' : ''}
          </Text>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

function StepButton({
  label,
  accessibilityLabel,
  onPress,
  disabled = false,
  theme,
}: {
  label: string;
  accessibilityLabel: string;
  onPress: () => void;
  disabled?: boolean;
  theme: ReturnType<typeof useTheme>;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      hitSlop={6}
      style={({ pressed }) => [
        styles.stepButton,
        {
          opacity: disabled ? 0.3 : pressed ? 0.5 : 1,
          cursor: disabled ? 'auto' : 'pointer',
        },
      ]}
    >
      <Text style={[styles.stepLabel, { color: theme.textMuted }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  flex: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderBottomWidth: 1,
  },
  dateStepper: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 4,
    minHeight: 34,
    maxWidth: 260,
    alignSelf: 'center',
  },
  stepButton: { paddingHorizontal: 10, paddingVertical: 4 },
  stepLabel: { fontSize: 18, lineHeight: 20 },
  dateLabel: { fontSize: 13, fontWeight: '600', flexShrink: 1 },
  scroll: { flex: 1 },
  scrollContent: {
    width: '100%',
    maxWidth: 720,
    alignSelf: 'center',
    paddingHorizontal: 24,
    paddingTop: 22,
    paddingBottom: 48,
    gap: 20,
  },
  titleInput: {
    fontSize: 27,
    fontWeight: '700',
    letterSpacing: -0.3,
    paddingVertical: 4,
    borderWidth: 0,
  },
  divider: { height: 1, width: '100%' },
  bodyInput: {
    fontSize: 17,
    lineHeight: 28,
    minHeight: 300,
    padding: 0,
    borderWidth: 0,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderTopWidth: 1,
  },
  footerText: { fontSize: 12 },
});
