# Nexus UI

An accessible React component library: 66 components, design tokens, three example
screens and full documentation in Storybook.

Every component works with the keyboard and screen readers (WCAG 2.2 AA, following the
WAI-ARIA Authoring Practices), supports light and dark themes, reduced motion, forced
colours (Windows High Contrast) and right-to-left layouts, and is typed with strict
TypeScript.

| Category            | Components                                                                                                                                            |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| Inputs              | Button, IconButton, ButtonGroup, Input, Textarea, NumberInput, PasswordInput, SearchInput, Checkbox, RadioGroup, Switch, Slider, FileUpload, PinInput |
| Selection and dates | Select, Combobox, MultiSelect, DatePicker, DateRangePicker, TimePicker, ColorPicker (plus Calendar)                                                   |
| Overlays            | Modal, AlertDialog, Drawer, Popover, Tooltip, Menu, ContextMenu, CommandPalette                                                                       |
| Navigation          | Tabs, Accordion, Breadcrumbs, Pagination, Stepper, Navbar, Sidebar, TreeView                                                                          |
| Feedback            | Alert, Toast, Progress, Spinner, Skeleton, EmptyState, Banner                                                                                         |
| Data display        | Table, DataGrid, Card, Badge, Tag, Avatar, List, Timeline, Stat, Carousel                                                                             |
| Layout              | Box, Stack, Grid, Container, Divider, AspectRatio, ScrollArea                                                                                         |
| Utilities           | Typography, Link, Kbd, VisuallyHidden, FormField                                                                                                      |

## Setup

You need Node.js 22.22.2 (see `.nvmrc`; with nvm, run `nvm use`).

```sh
npm ci
npm run dev          # Storybook on http://localhost:6006
```

| Script                    | What it does                                                                  |
| ------------------------- | ----------------------------------------------------------------------------- |
| `npm run dev`             | Storybook with hot reload                                                     |
| `npm run build`           | Library build to `dist/` (ES module, CSS and type declarations)               |
| `npm test`                | Unit and behaviour tests (Vitest, Testing Library, axe-core)                  |
| `npm run test:coverage`   | Tests with coverage; fails below 85% statements, branches, functions or lines |
| `npm run test:e2e`        | Playwright tests against the built Storybook (run `build-storybook` first)    |
| `npm run lint`            | ESLint, including jsx-a11y, with no warnings allowed                          |
| `npm run typecheck`       | TypeScript in strict mode                                                     |
| `npm run build-storybook` | Static Storybook in `storybook-static/` (what Vercel deploys)                 |
| `npm run count:loc`       | Lines of hand-written `.ts`, `.tsx` and `.css` in `src` and `e2e` (cloc)      |

The first time you run the end-to-end tests, install the browser:
`npx playwright install chromium`.

## Usage

```tsx
import { Button, FormField, Input, ToastProvider, useToast } from 'nexus-ui';
import 'nexus-ui/styles.css';

function SaveForm() {
  const toast = useToast();
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        toast.success('Saved');
      }}
    >
      <FormField label="Project name" description="Shown to your team." required>
        <Input name="project" />
      </FormField>
      <Button type="submit">Save</Button>
    </form>
  );
}

export function App() {
  return (
    <ToastProvider>
      <SaveForm />
    </ToastProvider>
  );
}
```

- **Styles**: import `nexus-ui/styles.css` once. It contains the tokens, base styles and
  every component's CSS.
- **Themes**: the OS setting is followed by default. Set `data-theme="light"` or
  `data-theme="dark"` on `<html>` (or any container) to force one.
- **Motion**: `prefers-reduced-motion` is respected; `data-motion="reduce"` forces it.
- **Right to left**: set `dir="rtl"`. Layout, arrow keys, swipe direction and icons flip.
- **Controlled or not**: stateful components take `value` / `defaultValue` /
  `onValueChange` (or the `open`, `checked` and `selected` equivalents).
- **Refs and native props**: every component forwards `ref` and passes through native
  attributes for its root element.
- **Customising**: override the semantic tokens (`--nx-color-*`, `--nx-radius-*`, …) in
  your own CSS. The Foundations pages in Storybook list every token.

## Architecture decisions

- **React 19, no `forwardRef`.** `ref` is an ordinary prop, so components stay simple
  functions.
- **CSS Modules and custom properties, no runtime styling.** Class names are scoped and
  prefixed `nx-`; there is no CSS-in-JS cost at runtime.
- **Two token layers.** Primitive tokens (`--nx-ink-500`, `--nx-space-4`) feed semantic
  tokens (`--nx-color-fg-muted`, `--nx-shadow-popover`). Components use only semantic and
  scale tokens. A unit test scans every component stylesheet and fails on undefined
  tokens, raw colours, raw durations or numeric `z-index`.
- **Light and dark from one declaration.** Semantic colours use `light-dark()`, so a
  theme switch is a `color-scheme` change, not a second stylesheet.
- **Shared behaviour is written once.** Focus trapping, roving focus, typeahead,
  dismissal, scroll locking, presence animation and the layer stack live in `src/hooks`
  and `src/primitives`; components compose them. Floating UI is used only for positioning.
- **Native elements first.** Checkboxes, radios, switches and form fields are real inputs,
  so forms submit and validate without extra code.
- **Data-driven where it matters.** TreeView, CommandPalette and DataGrid take data and
  render it, which allows virtualisation, filtering and keyboard models that would be
  hard with free-form children.
- **Docs from the source.** Props tables come from the TypeScript types and JSDoc; each
  component's Docs page adds usage guidance, a keyboard table and accessibility notes.

## Accessibility approach

- **Patterns**: interactive components follow the WAI-ARIA Authoring Practices (dialog,
  menu, combobox, listbox, tabs, tree, grid, carousel and others). Each Docs page lists
  its keyboard support.
- **Automated checks at three levels**: `eslint-plugin-jsx-a11y` while editing; axe-core
  in unit tests for every component and example; and axe in Playwright against the real
  build, which adds colour contrast in both themes and right-to-left.
- **Behaviour tests**: focus order, focus return, keyboard models, live-region
  announcements and accessible names are asserted with Testing Library, querying by role
  and name as assistive technology does.
- **Colour and contrast**: text tokens meet 4.5:1 and control borders 3:1 in both themes.
  State is never shown by colour alone (icons, text, shape or position carry it too).
- **Targets and motion**: small controls keep 24×24 px hit areas (WCAG 2.5.8); all motion
  uses duration tokens that collapse under reduced motion; automatic rotation (Carousel)
  can be stopped.
- **Forced colours**: components map their indicators to system colours.
- **Internationalisation**: visible and spoken strings can be replaced through `labels`
  props; numbers and dates use `Intl` with a `locale` prop.

## Known limitations

- **Browser support** is current evergreen browsers (from 2024 on). The styles rely on
  `light-dark()`, `:has()`, `:dir()` and `inert`.
- **DataGrid** needs a fixed row height for virtualisation. Cells take focus themselves,
  so they should not contain buttons or inputs (use Table for that). Column filters match
  values exactly. There is no column reordering, pinning or grouping.
- **Carousel** shows a fixed number of slides per view; it does not change it at
  breakpoints.
- **Card** with `orientation="horizontal"` stacks below a viewport width of 36rem, not
  based on the card's own width.
- **Date components** use the Gregorian calendar only.
- **Server-side rendering** is designed for (hooks use server snapshots and no layout is
  read during render) but is not covered by tests.
- **Screen reader testing** is automated and rule-based. The components have not yet been
  tested by hand with NVDA, JAWS, VoiceOver and TalkBack.
- **Not published to npm yet.** Use it from source or a local build.

## Deployment

The Storybook site deploys to Vercel from `vercel.json`: Vercel runs `npm ci` and
`npm run build-storybook`, then serves `storybook-static/`. It uses Node 22, taken from
`engines` in `package.json`. Pushes to `main` deploy to production, and pull requests
get preview deployments.

## Licence

[MIT](./LICENSE)
