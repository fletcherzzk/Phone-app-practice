1. [FAIL] **Medium — Returning from Settings accumulates duplicate Clock screens.** Settings is opened with `router.push('/settings')` at `src/app/index.tsx:25`, but successful Save and Cancel call `router.replace('/')` at `src/app/settings.tsx:30` and `src/app/settings.tsx:52`. Starting from [Clock], one cycle produces [Clock, Clock]; a second produces [Clock, Clock, Clock]. This was reproduced with the installed Expo Router StackRouter and the same PUSH/REPLACE action sequence. Back navigation now visits another Clock screen, and repeated settings visits retain unnecessary screens. The guard's Return button uses the same replacement pattern at `src/app/settings.tsx:13`. Returning should unwind to the existing Clock route rather than repeatedly replacing the Settings route with new Clock instances. [Expo Router navigation documentation](https://docs.expo.dev/router/basics/navigation/) confirms that push adds a screen and replace replaces the current screen.

### This is a really good catch !!!! Settings screen can spawn too many clock screens!


17. [WARN] **The approximately 90% timer-area requirement needs device measurement.** The two equal-flex panels absorb remaining height (`src/components/timer-panel.tsx:28`), while the controls use intrinsic height, wrapping buttons, and text (`src/app/index.tsx:38–41`). This should keep controls compact on typical portrait screens, but it does not guarantee a 90% ratio. Small screens, enlarged system text, wrapped messages, and the storage error banner can materially reduce the panel share. No device render was available to verify the proportion or accidental-tap spacing. Related spec: `SPEC.md:22`.

Not a problem, it looks good on my phone, so this one is rejected.


18. [WARN] **Native lifecycle behavior and iOS usability remain unverified.** `src/state/clock-provider.tsx:42–44` measures elapsed time with `performance.now()` and settles on AppState changes. This correctly handles delayed callbacks when timestamps advance, as the engine test demonstrates (`tests/clock.test.mjs:54–57`), but that synthetic test does not verify iOS lock/unlock, process suspension, actual sleep-clock behavior, or foreground restoration. `src/app/index.tsx:8` and `src/app/index.tsx:18` mount keep-awake while running, consistent with the [SDK 58 KeepAwake documentation](https://docs.expo.dev/versions/v58.0.0/sdk/keep-awake/). Actual device keep-awake, safe areas, VoiceOver, keyboard interaction, and large text still require native checks. This is a verification gap, not a demonstrated countdown failure.

Not a problem, it looks good on my phone, so this one is rejected.


19. [WARN] **Existing tests cover the engine, but omit the provider and screens.** `tests/clock.test.mjs:8–10` loads only `src/lib/clock.ts`. None of its eight tests mounts `ClockProvider`, mocks storage failures, checks navigation history, or verifies UI controls and persistence across launches. This leaves asynchronous storage, loading/saving states, and the duplicate-route defect outside regression coverage.

Confirmed, works on my phone


20. [WARN] **Every running tick updates the entire shared context.** `src/state/clock-provider.tsx:14–17` writes game state on each 50 ms tick (`src/state/clock-provider.tsx:42–43`). The provider publishes a fresh combined state/action object (`src/state/clock-provider.tsx:63–74`), invalidating all `useClock()` consumers even when the displayed whole-second text has not changed (`src/lib/clock.ts:54–59`). This is unnecessary update pressure for a simple clock, amplified if duplicate Clock routes remain mounted. No frame-rate or battery regression was measured; treat it as a performance concern rather than a demonstrated user-visible failure.

Confirmed, not a problem, the refreshing rate is good enough.



21. [WARN] **Presentation code is unusually compressed and repeats theme constants.** Examples include the nested status ternary at `src/components/timer-panel.tsx:10–11`, the entire loading branch at `src/app/index.tsx:12`, and several multi-property styles on single lines at `src/app/settings.tsx:69–82`. Colors such as #D5F58A and #171A16 are repeated across the screens, buttons, and timer panel. This makes state-dependent UI and consistent theme changes harder to review. Shared button/timer components and the separate pure engine already provide useful reuse; no naming-related logic defect was found.

It is acceptable, but I would change this if I have more time.



22. [WARN] **README remains starter documentation.** `README.md:1–3` describes a generic generated Expo app; `README.md:28–36` recommends the template reset command, and `README.md:40–41` presents lint/test setup as unfinished despite configured linting and existing tests. It does not explain the chess clock, implemented time-control bounds, or how to run its tests. This is a maintenance/documentation issue.

Of course.

23. [WARN] **SDK preservation cannot be established from the current snapshot alone.** `package.json:8` specifies Expo ~58.1.0, and the required router entry/configuration are present (`package.json:4`, `app.json:26–39`). No baseline dependency/configuration revision was compared, so the historical requirement to keep the existing SDK and preserve prior required configuration (`SPEC.md:97`) cannot be conclusively marked PASS. Nothing was changed during this review.

Expo SDK: still ~58.1.0
Expo Router: still ~58.0.33
This is not a problem.

