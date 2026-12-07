# Daybook

A private, offline-first diary that runs on Android, iOS and the web from one codebase.

![React Native](https://img.shields.io/badge/React%20Native-0.88-61dafb)
![Expo](https://img.shields.io/badge/Expo-SDK%2058-000020)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178c6)

## Why React Native (and why Expo)

Your preference was the right call for this project:

| Option | Verdict |
| --- | --- |
| **React Native + Expo** | One TypeScript codebase for Android, iOS and web. Expo Router/SDK handles the build tooling, OTA updates and native builds without a Mac. Chosen. |
| Flutter | Excellent native performance, but Dart is a second language and Flutter web renders to a canvas (worse text, accessibility and SEO than RN Web). |
| Capacitor + React | Great if you already have a web app; here it would mean building the UI twice or shipping a webview-only app. |
| Kotlin Multiplatform / Compose | Strong native Android, but iOS and especially web are still rough edges. |

Expo's managed workflow gives the shortest path from this repo to an App Store / Play Store build, while `react-native-web` produces a real DOM-based web app rather than a canvas.

## Features

- **Write and edit entries** with autosave (debounced) and an explicit save shortcut.
- **Backdate entries** — step the date back to log a day you missed.
- **Moods** — five levels, filterable from the list.
- **Tags** — comma separated, de-duplicated, capped at 10.
- **Search** across titles, bodies and tags, combined with the mood filter.
- **Stats** — day streak, entry count, word count, grouped by month.
- **Offline and private** — entries live in device storage; there is no account or server.
- **Dark mode** — follows the system theme.
- **Responsive** — single column on phones, master–detail split view on tablets and desktop.
- **Native touches** — iOS keyboard avoidance, Android hardware back button, web keyboard shortcuts.

## Run it

Requires Node 20+.

```bash
npm install

npm run web        # http://localhost:8081 in a browser
npm run android    # Android emulator or device via Expo Go
npm run ios        # iOS simulator (macOS) or Expo Go
npm start          # pick a target from the Expo dev menu
```

## Test and typecheck

```bash
npm test           # vitest, 27 unit tests over the domain logic
npm run typecheck  # tsc --noEmit, strict mode
```

## Build

```bash
npm run build:web            # static bundle in dist/
npx eas build -p android     # APK/AAB (requires an Expo account)
npx eas build -p ios         # IPA (requires an Expo account + Apple credentials)
```

`eas.json` contains `development`, `preview` (APK) and `production` profiles.

## How it fits together

```
App.tsx                       app shell, routing, wide/narrow layout, Android back
src/lib/entries.ts            pure domain logic: dates, search, grouping, streaks, parsing
src/lib/types.ts              Entry, Mood, MOODS
src/lib/storage.ts            AsyncStorage adapter (key: daybook.entries.v1)
src/lib/useDiary.ts           state + debounced persistence + flush on background
src/lib/theme.ts              light/dark palettes and type families
src/lib/seed.ts               sample entries for the onboarding button
src/components/               Button, EntryCard, MoodPicker, TagField, SearchField
src/screens/DiaryListScreen   stats, search, mood filter, month sections
src/screens/EntryEditorScreen title, mood, tags, date stepper, body, autosave status
tests/entries.test.ts         unit tests for the pure layer
```

All business logic is framework-free and unit tested; the screens only handle presentation and state wiring. That keeps the app easy to port or to back with a sync service later.

## Data and privacy

- Entries are stored per device with `@react-native-async-storage/async-storage`
  (`localStorage` on web, SQLite-backed storage on native).
- Nothing leaves the device. Uninstalling the app or clearing browser data deletes the diary.
- Storage is parsed defensively: corrupt or unknown data is discarded rather than crashing the app.
- **No export or backup yet.** That is the first item on the roadmap below, because device-local
  storage is a real limitation for something as personal as a diary.

## Roadmap

1. **Export / import** (JSON and Markdown) and an optional encrypted backup.
2. **Biometric / passcode lock** with `expo-local-authentication`.
3. **Reminders** — a daily writing notification with `expo-notifications`.
4. **Photos and voice notes** per entry.
5. **Calendar heatmap** for the writing habit.
6. **Optional sync** (iCloud/Google Drive or a small server) with end-to-end encryption.

## Known limitations

- Emoji glyphs depend on the system font. Desktop Linux without an emoji font shows placeholders
  in the mood picker; every mood also has a text label.
- The web build is a single-page app; serve `dist/` from any static host (add a rewrite to
  `index.html` if you later introduce URL routing).
- No automated component/E2E tests are committed; the domain layer is covered by unit tests and the
  flows were verified manually in a real browser.
