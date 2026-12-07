import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { BackHandler, Platform, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

import { Button } from './src/components/Button';
import { todayKey } from './src/lib/entries';
import { sampleEntries } from './src/lib/seed';
import { useTheme } from './src/lib/theme';
import { Entry } from './src/lib/types';
import { useDiary } from './src/lib/useDiary';
import { DiaryListScreen } from './src/screens/DiaryListScreen';
import { EntryEditorScreen } from './src/screens/EntryEditorScreen';

const WIDE_LAYOUT_BREAKPOINT = 920;

function isBlankEntry(entry: Entry): boolean {
  return !entry.title.trim() && !entry.body.trim() && entry.tags.length === 0 && entry.mood === null;
}

export default function App() {
  return (
    <SafeAreaProvider>
      <DiaryApp />
    </SafeAreaProvider>
  );
}

function DiaryApp() {
  const theme = useTheme();
  const { width } = useWindowDimensions();
  const isWide = width >= WIDE_LAYOUT_BREAKPOINT;
  const {
    entries,
    isLoading,
    saveState,
    error,
    addEntry,
    addEntries,
    updateEntry,
    removeEntry,
    flush,
  } = useDiary();
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const selected = useMemo(
    () => entries.find((entry) => entry.id === selectedId) ?? null,
    [entries, selectedId],
  );

  useEffect(() => {
    if (Platform.OS !== 'web' || typeof document === 'undefined') return;
    document.title = 'Daybook — a private diary';

    const STYLE_ID = 'daybook-web-focus';
    const existing = document.getElementById(STYLE_ID);
    if (existing) existing.remove();
    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = `
      input:focus, textarea:focus {
        outline: 2px solid ${theme.accent}66;
        outline-offset: 2px;
        border-radius: 6px;
      }
    `;
    document.head.appendChild(style);
    return () => style.remove();
  }, [theme.accent]);

  useEffect(() => {
    if (isLoading) return;
    if (selectedId && !entries.some((entry) => entry.id === selectedId)) {
      setSelectedId(null);
    }
  }, [entries, isLoading, selectedId]);

  const handleNew = () => {
    const entry = addEntry({ date: todayKey() });
    setSelectedId(entry.id);
  };

  const handleClose = useCallback(() => {
    if (selected && isBlankEntry(selected)) removeEntry(selected.id);
    setSelectedId(null);
    flush();
  }, [flush, removeEntry, selected]);

  useEffect(() => {
    if (Platform.OS !== 'android' || !selected) return;
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      handleClose();
      return true;
    });
    return () => subscription.remove();
  }, [handleClose, selected]);

  const handleDelete = () => {
    if (selected) removeEntry(selected.id);
    setSelectedId(null);
  };

  const listScreen = (
    <DiaryListScreen
      entries={entries}
      isLoading={isLoading}
      selectedId={isWide ? selectedId : null}
      onSelect={setSelectedId}
      onNew={handleNew}
      onLoadSamples={() => addEntries(sampleEntries())}
      compact={isWide}
    />
  );

  const editor = selected ? (
    <EntryEditorScreen
      key={selected.id}
      entry={selected}
      saveState={saveState}
      onChange={(patch) => updateEntry(selected.id, patch)}
      onClose={handleClose}
      onDelete={handleDelete}
      onFlush={flush}
    />
  ) : null;

  return (
    <SafeAreaView
      edges={['top', 'left', 'right', 'bottom']}
      style={[styles.safe, { backgroundColor: theme.background }]}
    >
      <StatusBar style={theme.scheme === 'dark' ? 'light' : 'dark'} />

      {error ? (
        <View style={[styles.errorBar, { backgroundColor: theme.accentSoft, borderColor: theme.border }]}>
          <Text style={[styles.errorText, { color: theme.danger }]}>{error}</Text>
        </View>
      ) : null}

      {isWide ? (
        <View style={styles.row}>
          <View style={[styles.sidebar, { borderColor: theme.border, backgroundColor: theme.background }]}>
            {listScreen}
          </View>
          <View style={styles.main}>
            {editor ?? (
              <View style={styles.placeholder}>
                <Text
                  style={[styles.placeholderTitle, { color: theme.text, fontFamily: theme.fonts.serif }]}
                >
                  Pick a page, or start a new one
                </Text>
                <Text style={[styles.placeholderBody, { color: theme.textMuted }]}>
                  Everything you write stays on this device.
                </Text>
                <Button label="+ New entry" onPress={handleNew} />
                <Button
                  label="Add sample entries"
                  variant="ghost"
                  onPress={() => addEntries(sampleEntries())}
                />
              </View>
            )}
          </View>
        </View>
      ) : editor ? (
        editor
      ) : (
        listScreen
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  row: { flex: 1, flexDirection: 'row' },
  sidebar: { width: 400, borderRightWidth: 1 },
  main: { flex: 1 },
  placeholder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    padding: 32,
  },
  placeholderTitle: { fontSize: 24, fontWeight: '700', textAlign: 'center' },
  placeholderBody: { fontSize: 14, textAlign: 'center', marginBottom: 8 },
  errorBar: { borderBottomWidth: 1, paddingHorizontal: 16, paddingVertical: 8 },
  errorText: { fontSize: 12 },
});
