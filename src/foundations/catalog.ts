/** Token names grouped for the Foundations pages. Values are read live from CSS. */

export const PALETTES = ['ink', 'iris', 'jade', 'amber', 'ruby', 'sky'] as const;
export const PALETTE_STEPS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950] as const;

/** Steps of one palette: ink has an extra 550 step for subtle text on tinted surfaces. */
export function paletteSteps(palette: (typeof PALETTES)[number]): readonly number[] {
  return palette === 'ink'
    ? [...PALETTE_STEPS.slice(0, 6), 550, ...PALETTE_STEPS.slice(6)]
    : PALETTE_STEPS;
}

export interface TokenEntry {
  name: string;
  usage: string;
}

export const SEMANTIC_COLOR_GROUPS: Record<string, readonly TokenEntry[]> = {
  Surfaces: [
    { name: '--nx-color-bg', usage: 'Page background' },
    { name: '--nx-color-bg-subtle', usage: 'Sidebars, table headers, read-only fields' },
    { name: '--nx-color-bg-muted', usage: 'Tracks, inactive fills' },
    { name: '--nx-color-bg-emphasis', usage: 'Tooltips and inverted chips' },
    { name: '--nx-color-surface', usage: 'Cards and controls' },
    { name: '--nx-color-surface-raised', usage: 'Popovers, menus, dialogs' },
    { name: '--nx-color-surface-sunken', usage: 'Wells and code blocks' },
    { name: '--nx-color-surface-hover', usage: 'Hovered rows and options' },
    { name: '--nx-color-surface-pressed', usage: 'Pressed ghost buttons' },
    { name: '--nx-color-surface-selected', usage: 'Selected rows and nav items' },
  ],
  Text: [
    { name: '--nx-color-fg', usage: 'Body text and headings' },
    { name: '--nx-color-fg-muted', usage: 'Secondary text, help text' },
    { name: '--nx-color-fg-subtle', usage: 'Placeholders and meta text' },
    { name: '--nx-color-fg-disabled', usage: 'Disabled labels (exempt from contrast)' },
    { name: '--nx-color-fg-inverse', usage: 'Text on emphasis backgrounds' },
    { name: '--nx-color-fg-link', usage: 'Links' },
  ],
  Borders: [
    { name: '--nx-color-border', usage: 'Dividers and card outlines' },
    { name: '--nx-color-border-subtle', usage: 'Row separators' },
    { name: '--nx-color-border-strong', usage: 'Emphasised separators' },
    { name: '--nx-color-border-control', usage: 'Form control outlines (3:1 contrast)' },
    { name: '--nx-color-focus-ring', usage: 'Keyboard focus indicator' },
  ],
  Accent: [
    { name: '--nx-color-accent', usage: 'Primary actions, selected state' },
    { name: '--nx-color-accent-hover', usage: 'Hovered primary actions' },
    { name: '--nx-color-accent-subtle', usage: 'Tinted backgrounds' },
    { name: '--nx-color-accent-fg', usage: 'Accent text on subtle backgrounds' },
    { name: '--nx-color-on-accent', usage: 'Text on accent fills' },
  ],
  Status: [
    { name: '--nx-color-success', usage: 'Success fills' },
    { name: '--nx-color-success-subtle', usage: 'Success backgrounds' },
    { name: '--nx-color-warning', usage: 'Warning fills' },
    { name: '--nx-color-warning-subtle', usage: 'Warning backgrounds' },
    { name: '--nx-color-danger', usage: 'Destructive actions and errors' },
    { name: '--nx-color-danger-subtle', usage: 'Error backgrounds' },
    { name: '--nx-color-info', usage: 'Informational fills' },
    { name: '--nx-color-info-subtle', usage: 'Informational backgrounds' },
  ],
};

export const SPACING_TOKENS = [
  '0-5',
  '1',
  '1-5',
  '2',
  '2-5',
  '3',
  '4',
  '5',
  '6',
  '8',
  '10',
  '12',
  '16',
  '20',
  '24',
].map((step) => `--nx-space-${step}`);

export const FONT_SIZE_TOKENS = [
  '2xs',
  'xs',
  'sm',
  'md',
  'lg',
  'xl',
  '2xl',
  '3xl',
  '4xl',
  '5xl',
].map((step) => `--nx-font-size-${step}`);

export const FONT_WEIGHT_TOKENS = ['regular', 'medium', 'semibold', 'bold'].map(
  (step) => `--nx-font-weight-${step}`,
);

export const LINE_HEIGHT_TOKENS = ['none', 'tight', 'snug', 'normal', 'relaxed'].map(
  (step) => `--nx-line-height-${step}`,
);

export const RADIUS_TOKENS = ['none', 'xs', 'sm', 'md', 'lg', 'xl', '2xl', 'full'].map(
  (step) => `--nx-radius-${step}`,
);

export const SHADOW_TOKENS = ['xs', 'sm', 'md', 'lg', 'xl', 'inset'].map(
  (step) => `--nx-shadow-${step}`,
);

export const Z_INDEX_TOKENS: readonly TokenEntry[] = [
  { name: '--nx-z-base', usage: 'Default stacking' },
  { name: '--nx-z-raised', usage: 'Sticky table headers, focused cells' },
  { name: '--nx-z-dropdown', usage: 'In-flow dropdowns' },
  { name: '--nx-z-sticky', usage: 'Sticky navbars' },
  { name: '--nx-z-banner', usage: 'Site-wide banners' },
  { name: '--nx-z-overlay', usage: 'Drawer and modal backdrops' },
  { name: '--nx-z-modal', usage: 'Dialogs and drawers' },
  { name: '--nx-z-popover', usage: 'Popovers, menus, listboxes' },
  { name: '--nx-z-toast', usage: 'Toast notifications' },
  { name: '--nx-z-tooltip', usage: 'Tooltips (always on top)' },
];

export const DURATION_TOKENS: readonly TokenEntry[] = [
  { name: '--nx-duration-instant', usage: 'Colour changes on press' },
  { name: '--nx-duration-fast', usage: 'Hover, focus, small popovers' },
  { name: '--nx-duration-normal', usage: 'Dialogs, accordions' },
  { name: '--nx-duration-slow', usage: 'Drawers, page-level transitions' },
  { name: '--nx-duration-slower', usage: 'Large surfaces, carousels' },
];

export const EASING_TOKENS: readonly TokenEntry[] = [
  { name: '--nx-ease-standard', usage: 'Most transitions' },
  { name: '--nx-ease-enter', usage: 'Elements appearing' },
  { name: '--nx-ease-exit', usage: 'Elements leaving' },
  { name: '--nx-ease-emphasized', usage: 'Playful emphasis (switch thumb)' },
  { name: '--nx-ease-linear', usage: 'Progress and spinners' },
];
