import type { Meta, StoryObj } from '@storybook/react-vite';
import { paletteSteps, PALETTES, SEMANTIC_COLOR_GROUPS } from './catalog';
import { FoundationPage, TokenTable } from './TokenTable';
import styles from './foundations.module.css';

const meta = {
  title: 'Foundations/Colour',
  tags: ['!autodocs'],
  parameters: { layout: 'padded' },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const SemanticColours: Story = {
  render: () => (
    <FoundationPage
      title="Colour"
      intro="Components only use semantic colour tokens. Each is declared once with light-dark(), so the same token resolves correctly in light and dark schemes. Switch the Theme toolbar to compare."
    >
      <p className={styles.note}>
        Text tokens meet WCAG 2.2 AA (4.5:1) on bg, bg-subtle, bg-muted and surface. Control borders
        meet the 3:1 non-text contrast requirement. In forced-colours mode components switch to
        system colours.
      </p>
      {Object.entries(SEMANTIC_COLOR_GROUPS).map(([group, tokens]) => (
        <TokenTable
          key={group}
          caption={group}
          tokens={tokens}
          showValue={false}
          preview={(name) => (
            <div className={styles.swatch} style={{ backgroundColor: `var(${name})` }} />
          )}
        />
      ))}
    </FoundationPage>
  ),
};

export const PrimitivePalette: Story = {
  render: () => (
    <FoundationPage
      title="Primitive palette"
      intro="Raw colour scales. They feed the semantic tokens and should not be used in components directly."
    >
      {PALETTES.map((palette) => (
        <div key={palette} className={styles.paletteGrid} role="group" aria-label={palette}>
          <h2 className={styles.paletteLabel}>{palette}</h2>
          {paletteSteps(palette).map((step) => (
            <div
              key={step}
              className={styles.paletteChip}
              style={{
                backgroundColor: `var(--nx-${palette}-${String(step)})`,
                color: step >= 500 ? 'var(--nx-white)' : 'var(--nx-ink-950)',
              }}
            >
              {step}
            </div>
          ))}
        </div>
      ))}
    </FoundationPage>
  ),
};
