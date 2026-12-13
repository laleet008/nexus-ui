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

- [ ] Select
- [ ] Combobox
- [ ] MultiSelect
- [ ] DatePicker
- [ ] DateRangePicker
- [ ] TimePicker
- [ ] ColorPicker

## Overlays

- [ ] Modal
- [ ] AlertDialog
- [ ] Drawer
- [ ] Popover
- [ ] Tooltip
- [ ] Menu
- [ ] ContextMenu
- [ ] CommandPalette

## Navigation

- [ ] Tabs
- [ ] Accordion
- [ ] Breadcrumbs
- [ ] Pagination
- [ ] Stepper
- [ ] Navbar
- [ ] Sidebar
- [ ] TreeView

## Feedback

- [ ] Alert
- [ ] Toast
- [ ] Progress
- [x] Spinner (built with Inputs for Button loading)
- [ ] Skeleton
- [ ] EmptyState
- [ ] Banner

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
- Next: Selection and dates (Select first; it sets up the listbox pattern reused by Combobox and
  MultiSelect).
