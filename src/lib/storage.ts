import AsyncStorage from '@react-native-async-storage/async-storage';

import { parseEntries, sortEntries } from './entries';
import { Entry } from './types';

const ENTRIES_KEY = 'daybook.entries.v1';

export async function loadEntries(): Promise<Entry[]> {
  const raw = await AsyncStorage.getItem(ENTRIES_KEY);
  return parseEntries(raw);
}

export async function saveEntries(entries: Entry[]): Promise<void> {
  await AsyncStorage.setItem(ENTRIES_KEY, JSON.stringify(sortEntries(entries)));
}
