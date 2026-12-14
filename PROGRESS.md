# Progress

Legend: `[x]` done (component, styles, tests incl. axe, stories with docs) · `[ ]` not started

## Phase 1 — Foundation

- [x] Tooling (Vite, TS, ESLint, Prettier, Vitest, Storybook, Playwright)
- [x] Tokens (colour, spacing, type, radius, shadow, z-index, motion)
- [x] Shared hooks and primitives
- [x] Storybook foundation pages

## Utilities

- [x] Typography
- [x] Link
- [x] Kbd
- [x] VisuallyHidden
- [x] FormField

## Layout

- [x] Box
- [x] Stack
- [x] Grid
- [x] Container
- [x] Divider
- [x] AspectRatio
- [x] ScrollArea

## Inputs

- [x] Button
- [x] IconButton
- [x] ButtonGroup
- [x] Input
- [x] Textarea
- [x] NumberInput
- [x] PasswordInput
- [x] SearchInput
- [x] Checkbox
- [x] RadioGroup
- [x] Switch
- [x] Slider
- [x] FileUpload
- [x] PinInput

## Selection and dates

- [x] Select
- [x] Combobox
- [x] MultiSelect
- [x] DatePicker
- [x] DateRangePicker
- [x] TimePicker
- [x] ColorPicker
- [x] Calendar / RangeCalendar (extra: shared by the date pickers, usable inline)

## Overlays

- [x] Modal
- [x] AlertDialog
- [x] Drawer
- [x] Popover
- [x] Tooltip
- [x] Menu
- [x] ContextMenu
- [x] CommandPalette

## Navigation

- [x] Tabs
- [x] Accordion
- [x] Breadcrumbs
- [x] Pagination
- [x] Stepper
- [x] Navbar
- [x] Sidebar
- [x] TreeView

## Feedback

- [x] Alert
- [x] Toast
- [x] Progress
- [x] Spinner (built with Inputs for Button loading)
- [x] Skeleton
- [x] EmptyState
- [x] Banner

## Data display

- [x] Table
- [x] DataGrid
- [x] Card
- [x] Badge
- [x] Tag
- [x] Avatar
- [x] List
- [x] Timeline
- [x] Stat
- [x] Carousel

## Examples

- [x] Admin dashboard
- [x] Booking flow
- [x] Settings page

## Delivery

- [x] Playwright e2e for key flows
- [x] GitHub Actions CI
- [x] vercel.json, .nvmrc, LICENSE, README (deployment moved from Netlify to Vercel)
- [x] Coverage ≥ 85% enforced
- [x] `count:loc` ≥ 25,000 (43,672 final)

## Log

- Foundation, Utilities, Layout: committed (f8ec126, fefe81c, cd44e8c).
- Inputs: 14 components plus Spinner. 288 tests pass; coverage 96% statements / 92% branches; lint,
  typecheck, library build and Storybook build clean. `count:loc` 13,402 at this point.
- Selection and dates: 7 components plus Calendar/RangeCalendar, a shared listbox layer
  (`src/primitives/listbox`) and FloatingPanel (`src/primitives/FloatingPanel.tsx`, reuse it for
  Popover). Layer stack now treats layers sharing an element as one overlay. 412 tests; coverage
  98% statements / 93% branches; `count:loc` 20,305.
- Overlays: 8 components. ModalLayer primitive (portal, backdrop, focus trap, scroll lock) backs
  Modal, AlertDialog, Drawer and CommandPalette; Popover wraps FloatingPanel (now with
  `moveFocus`). Menu exports `useMenuLevel` for ContextMenu, which anchors to a virtual element;
  portalled menus copy the anchor's `dir`. CommandPalette has its own fuzzy matcher
  (`CommandPalette/fuzzy.ts`). 515 tests; coverage 98.4% statements / 94% branches; `count:loc`
  25,577.
- Navigation: 8 components. Accordion uses `hidden="until-found"` for find-in-page; Pagination has
  a pure `getPaginationItems`; Navbar/NavbarDropdown and Sidebar groups are disclosure patterns
  (not menus); TreeView is data-driven (`treeUtils.ts`) with lazy loading. A disabled `type="label"`
  Tooltip no longer renames its trigger (Sidebar relies on this). 612 tests; coverage 98.5% /
  94.3%; `count:loc` 31,562.
- Feedback: 6 components (plus ProgressCircle, SkeletonText, SkeletonGroup). Status tones live in
  `shared.module.css` (`.toned` + `--nx-tone-*`) and `utils/tones.tsx`; reuse them for Badge/Tag.
  Toast keeps its list in a ref (`store`) with always-mounted live regions. 662 tests; coverage
  98.5% / 94.3%; `count:loc` 34,420.
- Data display: 10 components (plus TagGroup, AvatarGroup, StatGroup, Sparkline, Card parts).
  Table exports `useTableSort`/`sortRows`/`compareValues` (empty values last, stable, natural
  order), which DataGrid reuses. DataGrid is div-based (`role="grid"`) with a roving tab index,
  virtualised rows (`getRowRange`, active row always rendered), toolbar search plus column
  `filterOptions`, single/multiple selection, and resizing by pointer or Alt+arrows. Card and
  List use the stretched-link pattern (one link per card or row; trailing actions are raised
  above it). Tabs, Sidebar and Accordion stories now use Badge and Avatar. `StatusTone` is
  exported. 781 tests; coverage 98.4% statements / 94.4% branches; `count:loc` 41,624.
- Examples: `src/examples/` holds three full-screen stories built only from the public barrel
  (`../components`), with layout in `examples.module.css` (tokens only). `examples.test.tsx`
  renders each through `composeStories`, runs axe and drives a key interaction (palette command,
  booking validation, two-factor PinInput). Fixed a heading-order issue the axe run found (card
  titles under the page h1 must be h2). 788 tests; `count:loc` 43,403.
- Delivery: Playwright (`playwright.config.ts`, `e2e/`) serves `storybook-static` with
  `vite preview` and runs 15 specs on desktop and mobile Chromium (30 tests): the three
  example flows, menu/combobox/grid behaviour, and axe with colour contrast in light, dark and
  RTL. The in-browser axe run found two real issues, both fixed: `--nx-color-fg-subtle` was
  4.36:1 on `bg-subtle` (new primitive `--nx-ink-550`, ink-500 kept for dark-mode control
  borders), and the dashboard account trigger's name did not include its visible text.
  `cloc` is now a dev dependency so `count:loc` works after `npm ci`. A top-level `glob`
  override clears the only audit findings (from Storybook's docgen peer); props tables come
  from Storybook's docgen server (`services/core/docgen/*.json`). CI runs checks and e2e
  as two jobs. Clean `npm ci` then every script: all pass. 788 unit tests, 30 e2e; coverage
  98.5% statements / 94.5% branches / 99.6% functions / 99.7% lines; `count:loc` 43,672.
- Status: complete. Nothing is pushed.
