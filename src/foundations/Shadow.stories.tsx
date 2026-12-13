import type { Meta, StoryObj } from '@storybook/react-vite';
import { SHADOW_TOKENS } from './catalog';
import { FoundationPage, TokenTable } from './TokenTable';
import styles from './foundations.module.css';

const meta = {
  title: 'Foundations/Shadow',
  tags: ['!autodocs'],
} satisfies Meta;

export default meta;

export const Elevation: StoryObj<typeof meta> = {
  render: () => (
    <FoundationPage
      title="Shadow"
      intro="Elevation communicates layering. Shadow colours deepen automatically in dark mode. Forced-colours mode removes shadows, so overlays also carry a border."
    >
      <TokenTable
        caption="Elevation"
        showValue={false}
        tokens={[
          ...SHADOW_TOKENS.map((name) => ({ name })),
          { name: '--nx-shadow-control', usage: 'Inputs and buttons' },
          { name: '--nx-shadow-surface', usage: 'Cards' },
          { name: '--nx-shadow-popover', usage: 'Menus and popovers' },
          { name: '--nx-shadow-modal', usage: 'Dialogs' },
        ]}
        preview={(name) => (
          <div className={styles.shadowBox} style={{ boxShadow: `var(${name})` }} />
        )}
      />
    </FoundationPage>
  ),
};
