export const MOODS = [
  { id: 'great', label: 'Great', emoji: '😄', color: '#2F855A' },
  { id: 'good', label: 'Good', emoji: '🙂', color: '#3C8C6E' },
  { id: 'okay', label: 'Okay', emoji: '😐', color: '#B7791F' },
  { id: 'low', label: 'Low', emoji: '😕', color: '#C05621' },
  { id: 'awful', label: 'Awful', emoji: '😣', color: '#C53030' },
] as const;

export type Mood = (typeof MOODS)[number]['id'];

/** Local calendar day in `YYYY-MM-DD` form. */
export type DateKey = string;

export interface Entry {
  id: string;
  /** The day the entry is about, which can be backdated. */
  date: DateKey;
  title: string;
  body: string;
  mood: Mood | null;
  tags: string[];
  createdAt: string;
  updatedAt: string;
}

export interface EntryDraft {
  date: DateKey;
  title?: string;
  body?: string;
  mood?: Mood | null;
  tags?: string[];
}
