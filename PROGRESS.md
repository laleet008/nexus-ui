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

- [ ] Table
- [ ] DataGrid
- [ ] Card
- [ ] Badge
- [ ] Tag
- [ ] Avatar
- [ ] List
- [ ] Timeline
- [ ] Stat
- [ ] Carousel

## Examples

- [ ] Admin dashboard
- [ ] Booking flow
- [ ] Settings page

## Delivery

- [ ] Playwright e2e for key flows
- [ ] GitHub Actions CI
- [ ] netlify.toml, .nvmrc, LICENSE, README
- [x] Coverage ≥ 85% enforced
- [ ] `count:loc` ≥ 25,000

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
- TODO when Badge/Avatar exist: use them in Tabs, Sidebar and Accordion stories.
- Feedback: 6 components (plus ProgressCircle, SkeletonText, SkeletonGroup). Status tones live in
  `shared.module.css` (`.toned` + `--nx-tone-*`) and `utils/tones.tsx`; reuse them for Badge/Tag.
  Toast keeps its list in a ref (`store`) with always-mounted live regions. 662 tests; coverage
  98.5% / 94.3%; `count:loc` 34,420.
- Next: Data display (Table, DataGrid, Card, Badge, Tag, Avatar, List, Timeline, Stat, Carousel).
