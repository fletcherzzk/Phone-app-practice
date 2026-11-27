# Chess Clock code structure

The Expo project is `my-app/`. This document lives outside that project folder.

```text
Phone-app-practice/
|-- structure.md
`-- my-app/
    |-- app.json                 Expo configuration; portrait orientation
    |-- package.json             Expo SDK 58 dependencies and commands
    |-- package-lock.json        Reproducible dependency versions
    |-- tsconfig.json            Strict TypeScript and @/ source alias
    |-- eslint.config.js         Expo lint configuration
    |-- SPEC.md                  Product requirements
    |-- AGENTS.md                Project development instructions
    |-- assets/                  Existing app icons and splash assets
    |-- src/
    |   |-- app/                 Expo Router routes only
    |   |   |-- _layout.tsx      Native stack, error boundary, state provider
    |   |   |-- index.tsx        Home: two vertical timers and shared controls
    |   |   `-- settings.tsx     Validated time-control editor; save/cancel
    |   |-- components/
    |   |   |-- clock-button.tsx Accessible compact control button
    |   |   `-- timer-panel.tsx  Large clock target; upper panel rotated 180 degrees
    |   |-- lib/
    |   |   `-- clock.ts         Pure timer state machine, types, validation, formatting
    |   `-- state/
    |       `-- clock-provider.tsx Shared game state, elapsed-time ticks, persistence
    `-- tests/
        `-- clock.test.mjs       Timer acceptance and settings-validation tests
```

## State and persistence

The root provider shares settings and in-memory game state between both routes.
The clock state machine starts White, accepts only active-player moves, applies
Fischer increments, preserves turns through pauses, and freezes expired games.
Elapsed time uses `performance.now()` rather than counting interval callbacks.
The active clock continues to account for background time when the app resumes.
The screen stays awake during a running game. Force-closing discards the game.

AsyncStorage stores only `{ initialTime, increment }` at
`@chess-clock/time-control/v1`. Defaults are 300 seconds plus a 3-second increment.
Saved values are validated before use. Failed reads fall back with a visible
message; failed saves preserve the editable draft and allow retry. No accounts,
credentials, personal data, game history, analytics, or backend are used.

Settings accept 1 second through 24 hours initially and 0 through 600 seconds
of increment. Settings are available only in the ready state, including when
opened directly by URL. Saving resets both clocks to the new configuration.

## Development commands

Run commands from `my-app/` (use `npx.cmd`/`npm.cmd` where PowerShell blocks scripts):

- `npm start` — start Expo for Expo Go
- `npm run lint` — Expo ESLint checks
- `npx tsc --noEmit` — strict type checking
- `npm test` — deterministic timer and validation tests
- `npx expo export --platform ios` — validate the iOS production bundle
- `npx expo export --platform web` — validate the browser production bundle

Unused template screens, helper components, hooks, and styling were removed.
The existing app assets and required Expo configuration are retained.
