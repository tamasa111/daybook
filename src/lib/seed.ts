import { makeEntry, shiftDateKey, todayKey } from './entries';
import { Entry } from './types';

const SAMPLES: Array<{
  offset: number;
  title: string;
  mood: 'great' | 'good' | 'okay' | 'low' | 'awful';
  tags: string[];
  body: string;
}> = [
  {
    offset: 0,
    title: 'A slow morning, on purpose',
    mood: 'good',
    tags: ['morning', 'ritual'],
    body: 'Woke before the alarm and made coffee without checking my phone. Sat by the window for twenty minutes doing nothing at all. It is strange how much room a quiet morning makes for the rest of the day.',
  },
  {
    offset: 1,
    title: 'Long walk, no podcast',
    mood: 'great',
    tags: ['walk', 'outside'],
    body: 'Walked the river loop with nothing in my ears. Heard the water, a dog barking, two people arguing about a parking spot. Came home with a clear head and finished the thing I had been avoiding all week.',
  },
  {
    offset: 2,
    title: 'Rough one',
    mood: 'low',
    tags: ['work', 'tired'],
    body: 'Too many meetings, not enough finished work. Ate lunch at my desk again. Tomorrow I want to protect the morning for the deep work and leave the inbox for the afternoon.',
  },
  {
    offset: 4,
    title: 'Dinner with Sam',
    mood: 'great',
    tags: ['friends', 'food'],
    body: 'Sam made the squash pasta and we talked until the restaurant started stacking chairs. We should do this more than twice a year. Note to self: put a date in the calendar now, not later.',
  },
  {
    offset: 33,
    title: 'Notes on the new notebook',
    mood: 'okay',
    tags: ['writing'],
    body: 'Bought a notebook with slightly too many pages. Started with a list of small things I want to finish before the end of the month. The list is shorter than I expected, which felt good.',
  },
];

export function sampleEntries(now: Date = new Date()): Entry[] {
  const today = todayKey(now);
  return SAMPLES.map((sample, index) => {
    const stamp = new Date(now.getTime() - index * 60_000);
    return makeEntry(
      {
        date: shiftDateKey(today, -sample.offset),
        title: sample.title,
        mood: sample.mood,
        tags: sample.tags,
        body: sample.body,
      },
      stamp,
    );
  });
}
