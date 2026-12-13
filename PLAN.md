# Nexus UI — Build Plan

An accessible React component library documented in Storybook and deployed to Netlify.

## Resuming in a new session

1. Read this file and `PROGRESS.md`.
2. Run `npm ci`, then `npm run lint && npm run typecheck && npm test && npm run build`.
3. Continue with the first unchecked category in `PROGRESS.md`.

## Stack (pinned versions, chosen for peer compatibility)

| Concern     | Choice                                                                    | Why                                                                      |
| ----------- | ------------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| UI runtime  | React 19.3                                                                | `ref` is a regular prop, so components accept refs without `forwardRef`  |
| Language    | TypeScript 6.0 (strict, no `any`)                                         | typescript-eslint 8 supports `<6.1`, so TS 7 is not yet usable with lint |
| Build       | Vite 8 library mode + `tsc` for declarations                              | ESM output, CSS extracted to `nexus-ui.css`                              |
| Styling     | CSS Modules + CSS custom properties                                       | Scoped class names, themable tokens                                      |
| Positioning | `@floating-ui/react-dom`                                                  | Positioning only. Focus, dismissal and portals are our own primitives    |
| Dates       | `date-fns` 4                                                              | Calendar maths and formatting                                            |
| Unit tests  | Vitest 5, jsdom, React Testing Library, user-event, axe-core              | Behaviour + automated a11y                                               |
| E2E         | Playwright against the built Storybook                                    | Key flows in a real browser                                              |
| Docs        | Storybook 11 + addon-docs + addon-a11y                                    | Autodocs, props tables, a11y panel                                       |
| Lint        | ESLint 9 flat config, typescript-eslint, jsx-a11y, react-hooks, storybook | jsx-a11y and eslint-plugin-react do not support ESLint 10 yet            |
| Format      | Prettier 3                                                                |                                                                          |

## Architecture

```
src/
  tokens/        primitive + semantic tokens (CSS) and a typed token map for docs
  styles/        global base styles imported once by consumers
  utils/         cx, composeRefs, keyboard helpers, dom helpers
  hooks/         useControllableState, useFocusTrap, useRovingFocus, useDismiss,
                 useScrollLock, useTypeahead, useMediaQuery, usePrefersReducedMotion ...
  primitives/    Portal, Presence, FloatingLayer (Floating UI wrapper), DismissableLayer
  components/    one folder per component: Name.tsx, Name.module.css,
                 Name.test.tsx, Name.stories.tsx, index.ts
  foundations/   Storybook foundation pages (colour, spacing, type, radius, shadow, z-index, motion)
  examples/      Admin dashboard, booking flow, settings page (stories only)
  test/          test setup and axe helper
e2e/             Playwright specs
```

### Key decisions

- **Theming with `light-dark()`**: semantic colour tokens are declared once with
  `light-dark(lightValue, darkValue)`. `color-scheme` on `:root` follows the OS;
  `[data-theme="light" | "dark"]` forces a scheme.
- **Reduced motion**: all motion goes through `--nx-duration-*` tokens which collapse to
  `0.01ms` under `prefers-reduced-motion` or `[data-motion="reduce"]`.
- **Forced colours**: components add `@media (forced-colors: active)` rules that map
  indicators to system colours (`Highlight`, `CanvasText`, `GrayText`).
- **RTL**: only logical CSS properties; horizontal arrow-key handling flips when the
  nearest `dir` is `rtl` (`isRtl()` helper).
- **State**: every stateful component uses `useControllableState` (`value` /
  `defaultValue` / `onChange` pattern).
- **Shared behaviour**: focus trap, roving tabindex, typeahead, outside-click/Escape
  dismissal, scroll lock and portals are implemented once in `hooks/` and `primitives/`.
- **No hard-coded values** in component CSS: colours, spacing, radius, shadow, z-index,
  font and motion all come from tokens (enforced by review; a unit test scans
  component CSS for raw hex colours).

## Phases

1. Scaffold, tooling, tokens, hooks, primitives, foundations
2. Utilities + Layout
3. Inputs
4. Selection and dates
5. Overlays
6. Navigation
7. Feedback
8. Data display
9. Examples (3 screens)
10. E2E, CI, Netlify, README, coverage, final verification

After each phase: `lint`, `typecheck`, `test`, `build` must pass, then a Conventional
Commit and an update to `PROGRESS.md`.
