import { describe, expect, it } from 'vitest';

import {
  applyPatch,
  computeStats,
  computeStreak,
  dateKey,
  daysBetween,
  deriveTitle,
  excerpt,
  filterEntries,
  formatDateLabel,
  formatMonthLabel,
  groupByMonth,
  isDateKey,
  isEntry,
  makeEntry,
  normalizeTags,
  parseEntries,
  shiftDateKey,
  sortEntries,
  todayKey,
  wordCount,
} from '../src/lib/entries';
import { sampleEntries } from '../src/lib/seed';
import { Entry } from '../src/lib/types';

const NOW = new Date(2026, 11, 7, 10, 30, 0); // 7 Dec 2026, local time

function entryOn(date: string, overrides: Partial<Entry> = {}): Entry {
  return {
    ...makeEntry({ date, title: 'Entry', body: 'Some words here.' }, NOW),
    ...overrides,
  };
}

describe('date helpers', () => {
  it('formats local dates without UTC drift', () => {
    expect(dateKey(new Date(2026, 0, 5))).toBe('2026-01-05');
    expect(todayKey(NOW)).toBe('2026-12-07');
  });

  it('validates date keys strictly', () => {
    expect(isDateKey('2026-12-07')).toBe(true);
    expect(isDateKey('2024-02-29')).toBe(true);
    expect(isDateKey('2026-02-31')).toBe(false);
    expect(isDateKey('2026-13-01')).toBe(false);
    expect(isDateKey('07-12-2026')).toBe(false);
    expect(isDateKey(20261207)).toBe(false);
  });

  it('shifts across month and year boundaries', () => {
    expect(shiftDateKey('2026-12-31', 1)).toBe('2027-01-01');
    expect(shiftDateKey('2026-03-01', -1)).toBe('2026-02-28');
    expect(shiftDateKey('2024-03-01', -1)).toBe('2024-02-29');
  });

  it('counts whole days between keys', () => {
    expect(daysBetween('2026-12-06', '2026-12-07')).toBe(1);
    expect(daysBetween('2026-12-07', '2026-12-07')).toBe(0);
    expect(daysBetween('2026-11-30', '2026-12-02')).toBe(2);
  });

  it('labels recent days relative to today', () => {
    expect(formatDateLabel('2026-12-07', '2026-12-07')).toBe('Today');
    expect(formatDateLabel('2026-12-06', '2026-12-07')).toBe('Yesterday');
    expect(formatDateLabel('2026-12-08', '2026-12-07')).toBe('Tomorrow');
    expect(formatDateLabel('2026-12-01', '2026-12-07')).toBe('Tue, 1 Dec');
    expect(formatDateLabel('2025-12-01', '2026-12-07')).toBe('Mon, 1 Dec 2025');
  });

  it('labels months', () => {
    expect(formatMonthLabel('2026-12-01')).toBe('December 2026');
  });
});

describe('text helpers', () => {
  it('counts words and handles whitespace', () => {
    expect(wordCount('')).toBe(0);
    expect(wordCount('   \n\t ')).toBe(0);
    expect(wordCount('one two  three\nfour')).toBe(4);
  });

  it('collapses and truncates excerpts', () => {
    expect(excerpt('  hello   world \n next ')).toBe('hello world next');
    expect(excerpt('abcdefghij', 5)).toBe('abcde…');
    expect(excerpt('abcde', 5)).toBe('abcde');
  });

  it('derives a title from the first body line', () => {
    expect(deriveTitle({ title: 'Given', body: 'Body' })).toBe('Given');
    expect(deriveTitle({ title: '   ', body: '\n\n First real line \nsecond' })).toBe('First real line');
    expect(deriveTitle({ title: '', body: '' })).toBe('Untitled entry');
    expect(deriveTitle({ title: '', body: 'x'.repeat(100) })).toBe(`${'x'.repeat(70)}…`);
  });

  it('normalizes tags', () => {
    expect(normalizeTags(' work, Travel ,work,  ,travel ')).toEqual(['work', 'Travel']);
    expect(normalizeTags(['a', 'A', 'b'])).toEqual(['a', 'b']);
    expect(normalizeTags(Array.from({ length: 15 }, (_, i) => `tag${i}`))).toHaveLength(10);
    expect(normalizeTags('x'.repeat(40))[0]).toHaveLength(24);
  });
});

describe('entries', () => {
  it('creates entries with defaults and a stable timestamp', () => {
    const entry = makeEntry({ date: '2026-12-07' }, NOW);
    expect(entry.id).toBeTruthy();
    expect(entry.date).toBe('2026-12-07');
    expect(entry.title).toBe('');
    expect(entry.body).toBe('');
    expect(entry.mood).toBeNull();
    expect(entry.tags).toEqual([]);
    expect(entry.createdAt).toBe(NOW.toISOString());
  });

  it('falls back to today when the draft date is invalid', () => {
    expect(makeEntry({ date: 'not-a-date' }, NOW).date).toBe('2026-12-07');
  });

  it('patches entries and bumps updatedAt', () => {
    const entry = entryOn('2026-12-07');
    const later = new Date(NOW.getTime() + 60_000);
    const patched = applyPatch(entry, { title: 'New title', mood: 'good', date: '2026-12-05' }, later);
    expect(patched.title).toBe('New title');
    expect(patched.mood).toBe('good');
    expect(patched.date).toBe('2026-12-05');
    expect(patched.body).toBe(entry.body);
    expect(patched.updatedAt).toBe(later.toISOString());
  });

  it('ignores invalid patch dates', () => {
    const entry = entryOn('2026-12-07');
    expect(applyPatch(entry, { date: '2026-99-99' }, NOW).date).toBe('2026-12-07');
  });

  it('sorts newest day first, then most recently edited', () => {
    const older = entryOn('2026-12-05', { updatedAt: '2026-12-05T10:00:00.000Z' });
    const sameDayEarly = entryOn('2026-12-07', { updatedAt: '2026-12-07T08:00:00.000Z' });
    const sameDayLate = entryOn('2026-12-07', { updatedAt: '2026-12-07T09:00:00.000Z' });
    expect(sortEntries([older, sameDayEarly, sameDayLate]).map((e) => e.updatedAt)).toEqual([
      sameDayLate.updatedAt,
      sameDayEarly.updatedAt,
      older.updatedAt,
    ]);
  });
});

describe('filtering and grouping', () => {
  const entries = [
    entryOn('2026-12-07', { title: 'Morning run', body: 'Felt strong', mood: 'great', tags: ['health'] }),
    entryOn('2026-12-06', { title: 'Work notes', body: 'Long meeting about budgets', mood: 'low', tags: ['work'] }),
    entryOn('2026-11-20', { title: 'Trip', body: 'Train to the coast', mood: 'good', tags: ['travel', 'work'] }),
  ];

  it('matches all query tokens across title, body and tags', () => {
    expect(filterEntries(entries, { query: 'work' })).toHaveLength(2);
    expect(filterEntries(entries, { query: 'long meeting' })).toHaveLength(1);
    expect(filterEntries(entries, { query: 'TRAVEL coast' })).toHaveLength(1);
    expect(filterEntries(entries, { query: 'nope' })).toHaveLength(0);
  });

  it('filters by mood', () => {
    expect(filterEntries(entries, { mood: 'low' }).map((e) => e.title)).toEqual(['Work notes']);
    expect(filterEntries(entries, { mood: null })).toHaveLength(3);
  });

  it('groups entries by month, newest first', () => {
    const groups = groupByMonth(entries);
    expect(groups.map((group) => group.label)).toEqual(['December 2026', 'November 2026']);
    expect(groups[0].entries).toHaveLength(2);
    expect(groups[1].entries[0].title).toBe('Trip');
  });
});

describe('streaks and stats', () => {
  it('counts consecutive days ending today', () => {
    const entries = [entryOn('2026-12-07'), entryOn('2026-12-06'), entryOn('2026-12-05')];
    expect(computeStreak(entries, '2026-12-07')).toBe(3);
  });

  it('still counts a streak that ended yesterday', () => {
    const entries = [entryOn('2026-12-06'), entryOn('2026-12-05')];
    expect(computeStreak(entries, '2026-12-07')).toBe(2);
  });

  it('resets after a missed day', () => {
    const entries = [entryOn('2026-12-07'), entryOn('2026-12-05')];
    expect(computeStreak(entries, '2026-12-07')).toBe(1);
    expect(computeStreak([], '2026-12-07')).toBe(0);
  });

  it('computes diary stats', () => {
    const entries = [
      entryOn('2026-12-07', { body: 'one two three' }),
      entryOn('2026-12-07', { body: 'four five' }),
      entryOn('2026-12-06', { body: '' }),
    ];
    expect(computeStats(entries, '2026-12-07')).toEqual({
      total: 3,
      words: 5,
      streak: 2,
      daysWritten: 2,
    });
  });
});

describe('storage parsing', () => {
  it('returns an empty list for missing or corrupt data', () => {
    expect(parseEntries(null)).toEqual([]);
    expect(parseEntries('not json')).toEqual([]);
    expect(parseEntries('{"foo": 1}')).toEqual([]);
    expect(parseEntries('42')).toEqual([]);
  });

  it('keeps valid entries and drops malformed ones', () => {
    const valid = entryOn('2026-12-07');
    const raw = JSON.stringify([valid, { id: 'x' }, null, { ...valid, id: 'y', date: '2026-02-31' }]);
    const parsed = parseEntries(raw);
    expect(parsed).toHaveLength(1);
    expect(parsed[0].id).toBe(valid.id);
  });

  it('accepts the wrapped { entries } shape and normalizes tags', () => {
    const valid = entryOn('2026-12-07', { tags: ['One', 'one', 'Two'] });
    const parsed = parseEntries(JSON.stringify({ entries: [valid] }));
    expect(parsed[0].tags).toEqual(['One', 'Two']);
  });

  it('validates entry shape', () => {
    expect(isEntry(entryOn('2026-12-07'))).toBe(true);
    expect(isEntry({ ...entryOn('2026-12-07'), mood: 'ecstatic' })).toBe(false);
    expect(isEntry({ ...entryOn('2026-12-07'), tags: [1] })).toBe(false);
    expect(isEntry(null)).toBe(false);
  });
});

describe('sample entries', () => {
  it('produces valid, backdated entries', () => {
    const samples = sampleEntries(NOW);
    expect(samples.length).toBeGreaterThan(0);
    expect(samples.every(isEntry)).toBe(true);
    expect(samples[0].date).toBe('2026-12-07');
    expect(samples.some((entry) => entry.date.startsWith('2026-11'))).toBe(true);
  });
});
