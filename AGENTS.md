# AGENTS.md

Repository notes for AI agents and contributors. Keep this file current when structure,
commands or non-obvious constraints change.

## What this is

**Daybook** — an offline-first diary built with Expo (SDK 58), React Native 0.88, React 19 and
TypeScript. One codebase targets Android, iOS and web (`react-native-web`). Entries are stored
locally; there is no backend.

## Commands

```bash
npm install          # install dependencies (use npx expo install for native packages)
npm run web          # dev server, web
npm run android      # dev server, Android
npm run ios          # dev server, iOS (macOS or Expo Go)
npm test             # vitest run (tests/*.test.ts)
npm run test:watch   # vitest watch
npm run typecheck    # tsc --noEmit
npm run build:web    # expo export --platform web -> dist/
```

Serve a production build with `python3 -m http.server 12000 --directory dist`.

## Architecture

- `App.tsx` — shell: safe area, theme, route state (`selectedId`), narrow vs wide layout
  (breakpoint 920px), Android hardware back handler, web `<style>` injection for focus rings.
- `src/lib/entries.ts` — **all** domain logic, framework-free and unit tested: date keys,
  filtering, grouping, streaks, tag normalization, entry creation/patching, defensive parsing.
- `src/lib/types.ts` — `Entry`, `EntryDraft`, `Mood`, `MOODS` (emoji + label + colour).
- `src/lib/storage.ts` — AsyncStorage read/write, key `daybook.entries.v1`.
- `src/lib/useDiary.ts` — entries state, debounced (500 ms) persistence, flush on
  background/unmount, `SaveState` (`idle | saving | saved | error`).
- `src/lib/theme.ts` — light/dark palettes; `useTheme()` follows the OS colour scheme.
- `src/components/` — presentational pieces; each calls `useTheme()`.
- `src/screens/` — list and editor. Screens hold local form state and call `onChange` on every
  keystroke; the hook owns debouncing and persistence.

## Conventions

- Keep `src/lib/entries.ts` free of React Native imports so it stays unit testable and portable.
- New behaviour in the domain layer needs a test in `tests/entries.test.ts`.
- Style with `StyleSheet.create` + theme colours passed inline; no hardcoded palette values in
  components.
- Interactive elements need `accessibilityRole`/`accessibilityLabel`; text inputs already set
  `accessibilityLabel` because the browser E2E checks rely on them.
- Use `npx expo install <pkg>` rather than `npm install` for native modules so versions match SDK 58.

## Gotchas

- **RN Web `TextInput` calls `event.stopPropagation()` on keydown** (react-native-web #612).
  Global shortcuts must be registered in the capture phase:
  `window.addEventListener('keydown', handler, true)`. See `EntryEditorScreen`.
- `cursor` styles only accept `'auto' | 'pointer'` in the RN 0.88 types (`CursorValue`); `'default'`
  fails typecheck.
- `DateKey` is a local `YYYY-MM-DD` string. Never parse with `new Date(key)` (UTC shift); use
  `parseDateKey`.
- Storage may contain the legacy wrapped shape `{ entries: [...] }`; `parseEntries` accepts both and
  drops invalid entries.
- Empty entries are created immediately on "New entry"; `App.handleClose` deletes them if they are
  still blank so the list never accumulates empty cards.
- `app.json` uses the `expo-splash-screen` config plugin; changing splash artwork requires a native
  rebuild (`npx expo prebuild` / EAS), not just a JS reload.

## Verification

- `npm test` and `npm run typecheck` must pass before committing.
- Flows that need a browser (autosave, persistence after reload, search/filter, delete, dark mode,
  responsive split view, keyboard shortcuts) were verified with a Playwright-core harness pointed at
  `/usr/bin/chromium`; it is intentionally not committed to keep dependencies lean.
