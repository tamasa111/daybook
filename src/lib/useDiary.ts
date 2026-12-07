import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';

import { applyPatch, makeEntry, sortEntries } from './entries';
import { loadEntries, saveEntries } from './storage';
import { Entry, EntryDraft } from './types';

export type SaveState = 'idle' | 'saving' | 'saved' | 'error';

const SAVE_DELAY_MS = 500;

export function useDiary() {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [saveState, setSaveState] = useState<SaveState>('idle');
  const [error, setError] = useState<string | null>(null);

  const entriesRef = useRef<Entry[]>([]);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pendingRef = useRef<Entry[] | null>(null);
  const mountedRef = useRef(true);

  useEffect(() => {
    let cancelled = false;
    loadEntries()
      .then((loaded) => {
        if (cancelled) return;
        entriesRef.current = loaded;
        setEntries(loaded);
      })
      .catch(() => {
        if (!cancelled) setError('Your entries could not be loaded from this device.');
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const writePending = useCallback(async (reflectState: boolean) => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    const pending = pendingRef.current;
    pendingRef.current = null;
    if (!pending) return;
    try {
      await saveEntries(pending);
      if (reflectState && mountedRef.current) setSaveState('saved');
    } catch {
      if (reflectState && mountedRef.current) {
        setSaveState('error');
        setError('Your latest changes could not be saved.');
      }
    }
  }, []);

  const commit = useCallback(
    (next: Entry[]) => {
      const sorted = sortEntries(next);
      entriesRef.current = sorted;
      pendingRef.current = sorted;
      setEntries(sorted);
      setSaveState('saving');
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => {
        void writePending(true);
      }, SAVE_DELAY_MS);
    },
    [writePending],
  );

  useEffect(() => {
    mountedRef.current = true;
    const subscription = AppState.addEventListener('change', (state) => {
      if (state !== 'active') void writePending(false);
    });
    return () => {
      mountedRef.current = false;
      subscription.remove();
      void writePending(false);
    };
  }, [writePending]);

  const addEntry = useCallback(
    (draft: EntryDraft): Entry => {
      const entry = makeEntry(draft);
      commit([entry, ...entriesRef.current]);
      return entry;
    },
    [commit],
  );

  const updateEntry = useCallback(
    (id: string, patch: Partial<EntryDraft>) => {
      commit(entriesRef.current.map((entry) => (entry.id === id ? applyPatch(entry, patch) : entry)));
    },
    [commit],
  );

  const removeEntry = useCallback(
    (id: string) => {
      commit(entriesRef.current.filter((entry) => entry.id !== id));
    },
    [commit],
  );

  const addEntries = useCallback(
    (incoming: Entry[]) => {
      const known = new Set(entriesRef.current.map((entry) => entry.id));
      commit([...incoming.filter((entry) => !known.has(entry.id)), ...entriesRef.current]);
    },
    [commit],
  );

  const flush = useCallback(() => writePending(true), [writePending]);

  return {
    entries,
    isLoading,
    saveState,
    error,
    addEntry,
    addEntries,
    updateEntry,
    removeEntry,
    flush,
  };
}
