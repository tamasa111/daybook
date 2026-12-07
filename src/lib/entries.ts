import { DateKey, Entry, EntryDraft, MOODS, Mood } from './types';

const DAY_MS = 24 * 60 * 60 * 1000;
const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const pad = (value: number) => String(value).padStart(2, '0');

export function dateKey(date: Date): DateKey {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function todayKey(now: Date = new Date()): DateKey {
  return dateKey(now);
}

/** Parses a `YYYY-MM-DD` key as a local date (never UTC, so no off-by-one days). */
export function parseDateKey(key: DateKey): Date {
  const [year, month, day] = key.split('-').map(Number);
  return new Date(year, (month ?? 1) - 1, day ?? 1);
}

export function isDateKey(value: unknown): value is DateKey {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = parseDateKey(value);
  return !Number.isNaN(parsed.getTime()) && dateKey(parsed) === value;
}

export function shiftDateKey(key: DateKey, days: number): DateKey {
  const date = parseDateKey(key);
  date.setDate(date.getDate() + days);
  return dateKey(date);
}

/** Whole days between two keys (positive when `later` is after `earlier`). */
export function daysBetween(earlier: DateKey, later: DateKey): number {
  const a = parseDateKey(earlier).getTime();
  const b = parseDateKey(later).getTime();
  return Math.round((b - a) / DAY_MS);
}

export function formatDateLabel(key: DateKey, today: DateKey = todayKey()): string {
  const delta = daysBetween(key, today);
  if (delta === 0) return 'Today';
  if (delta === 1) return 'Yesterday';
  if (delta === -1) return 'Tomorrow';
  const date = parseDateKey(key);
  const sameYear = date.getFullYear() === parseDateKey(today).getFullYear();
  const weekday = WEEKDAYS[date.getDay()];
  const month = MONTHS[date.getMonth()].slice(0, 3);
  return sameYear
    ? `${weekday}, ${date.getDate()} ${month}`
    : `${weekday}, ${date.getDate()} ${month} ${date.getFullYear()}`;
}

export function formatMonthLabel(key: DateKey): string {
  const date = parseDateKey(key);
  return `${MONTHS[date.getMonth()]} ${date.getFullYear()}`;
}

export function dateParts(key: DateKey) {
  const date = parseDateKey(key);
  return {
    day: date.getDate(),
    monthShort: MONTHS[date.getMonth()].slice(0, 3),
    weekdayShort: WEEKDAYS[date.getDay()],
  };
}

export function wordCount(text: string): number {
  const trimmed = text.trim();
  return trimmed ? trimmed.split(/\s+/).length : 0;
}

export function excerpt(body: string, maxLength = 160): string {
  const collapsed = body.replace(/\s+/g, ' ').trim();
  if (collapsed.length <= maxLength) return collapsed;
  return `${collapsed.slice(0, maxLength).trimEnd()}…`;
}

/** Falls back to the first non-empty body line when no title was written. */
export function deriveTitle(entry: Pick<Entry, 'title' | 'body'>): string {
  const title = entry.title.trim();
  if (title) return title;
  const firstLine = entry.body
    .split('\n')
    .map((line) => line.trim())
    .find(Boolean);
  if (!firstLine) return 'Untitled entry';
  return firstLine.length > 70 ? `${firstLine.slice(0, 70).trimEnd()}…` : firstLine;
}

export function isMood(value: unknown): value is Mood {
  return typeof value === 'string' && MOODS.some((mood) => mood.id === value);
}

export function moodMeta(mood: Mood | null) {
  return MOODS.find((candidate) => candidate.id === mood) ?? null;
}

/** Trims, de-duplicates case-insensitively and drops empties. */
export function normalizeTags(input: string | string[]): string[] {
  const raw = Array.isArray(input) ? input : input.split(',');
  const seen = new Set<string>();
  const tags: string[] = [];
  for (const candidate of raw) {
    const tag = candidate.trim().replace(/\s+/g, ' ');
    if (!tag) continue;
    const fingerprint = tag.toLowerCase();
    if (seen.has(fingerprint)) continue;
    seen.add(fingerprint);
    tags.push(tag.length > 24 ? tag.slice(0, 24) : tag);
    if (tags.length >= 10) break;
  }
  return tags;
}

function newId(): string {
  const cryptoApi = (globalThis as { crypto?: { randomUUID?: () => string } }).crypto;
  if (cryptoApi && typeof cryptoApi.randomUUID === 'function') {
    return cryptoApi.randomUUID();
  }
  return `e_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
}

export function makeEntry(draft: EntryDraft, now: Date = new Date()): Entry {
  const timestamp = now.toISOString();
  return {
    id: newId(),
    date: isDateKey(draft.date) ? draft.date : todayKey(now),
    title: draft.title?.trim() ?? '',
    body: draft.body ?? '',
    mood: draft.mood ?? null,
    tags: normalizeTags(draft.tags ?? []),
    createdAt: timestamp,
    updatedAt: timestamp,
  };
}

export function applyPatch(entry: Entry, patch: Partial<EntryDraft>, now: Date = new Date()): Entry {
  return {
    ...entry,
    title: patch.title !== undefined ? patch.title : entry.title,
    body: patch.body !== undefined ? patch.body : entry.body,
    mood: patch.mood !== undefined ? patch.mood : entry.mood,
    tags: patch.tags !== undefined ? normalizeTags(patch.tags) : entry.tags,
    date: patch.date !== undefined && isDateKey(patch.date) ? patch.date : entry.date,
    updatedAt: now.toISOString(),
  };
}

/** Newest day first; within a day, most recently edited first. */
export function sortEntries(entries: Entry[]): Entry[] {
  return [...entries].sort((a, b) => {
    if (a.date !== b.date) return a.date < b.date ? 1 : -1;
    return a.updatedAt < b.updatedAt ? 1 : -1;
  });
}

export interface EntryFilter {
  query?: string;
  mood?: Mood | null;
}

export function matchesFilter(entry: Entry, { query = '', mood = null }: EntryFilter): boolean {
  if (mood && entry.mood !== mood) return false;
  const tokens = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (tokens.length === 0) return true;
  const haystack = [entry.title, entry.body, entry.tags.join(' ')].join(' ').toLowerCase();
  return tokens.every((token) => haystack.includes(token));
}

export function filterEntries(entries: Entry[], filter: EntryFilter = {}): Entry[] {
  return sortEntries(entries.filter((entry) => matchesFilter(entry, filter)));
}

export interface EntryGroup {
  key: string;
  label: string;
  entries: Entry[];
}

export function groupByMonth(entries: Entry[]): EntryGroup[] {
  const groups = new Map<string, Entry[]>();
  for (const entry of sortEntries(entries)) {
    const key = entry.date.slice(0, 7);
    const bucket = groups.get(key);
    if (bucket) bucket.push(entry);
    else groups.set(key, [entry]);
  }
  return [...groups.entries()]
    .sort(([a], [b]) => (a < b ? 1 : -1))
    .map(([key, grouped]) => ({ key, label: formatMonthLabel(`${key}-01`), entries: grouped }));
}

/** Consecutive days written, counting back from today (or yesterday if today is still blank). */
export function computeStreak(entries: Entry[], today: DateKey = todayKey()): number {
  if (entries.length === 0) return 0;
  const days = new Set(entries.map((entry) => entry.date));
  let cursor = days.has(today) ? today : shiftDateKey(today, -1);
  if (!days.has(cursor)) return 0;
  let streak = 0;
  while (days.has(cursor)) {
    streak += 1;
    cursor = shiftDateKey(cursor, -1);
  }
  return streak;
}

export interface DiaryStats {
  total: number;
  words: number;
  streak: number;
  daysWritten: number;
}

export function computeStats(entries: Entry[], today: DateKey = todayKey()): DiaryStats {
  return {
    total: entries.length,
    words: entries.reduce((sum, entry) => sum + wordCount(entry.body), 0),
    streak: computeStreak(entries, today),
    daysWritten: new Set(entries.map((entry) => entry.date)).size,
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function isEntry(value: unknown): value is Entry {
  if (!isRecord(value)) return false;
  return (
    typeof value.id === 'string' &&
    value.id.length > 0 &&
    isDateKey(value.date) &&
    typeof value.title === 'string' &&
    typeof value.body === 'string' &&
    (value.mood === null || isMood(value.mood)) &&
    Array.isArray(value.tags) &&
    value.tags.every((tag) => typeof tag === 'string') &&
    typeof value.createdAt === 'string' &&
    typeof value.updatedAt === 'string'
  );
}

/** Defensive parse: storage can be corrupted, hand-edited or from an older build. */
export function parseEntries(raw: string | null): Entry[] {
  if (!raw) return [];
  try {
    const data: unknown = JSON.parse(raw);
    const list = Array.isArray(data)
      ? data
      : isRecord(data) && Array.isArray(data.entries)
        ? data.entries
        : [];
    return sortEntries(list.filter(isEntry).map((entry) => ({ ...entry, tags: normalizeTags(entry.tags) })));
  } catch {
    return [];
  }
}
