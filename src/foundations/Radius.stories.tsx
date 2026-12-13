import type { Meta, StoryObj } from '@storybook/react-vite';
import { RADIUS_TOKENS } from './catalog';
import { FoundationPage, TokenTable } from './TokenTable';
import styles from './foundations.module.css';

const meta = {
  title: 'Foundations/Radius',
  tags: ['!autodocs'],
} satisfies Meta;

export default meta;

export const Scale: StoryObj<typeof meta> = {
  render: () => (
    <FoundationPage
      title="Radius"
      intro="Controls use --nx-radius-control (md), cards use --nx-radius-surface (lg) and dialogs use --nx-radius-overlay (xl). The slightly squared corners are part of the Nexus look."
    >
      <TokenTable
        caption="Radius scale"
        tokens={[
          ...RADIUS_TOKENS.map((name) => ({ name })),
          { name: '--nx-radius-control', usage: 'Buttons and inputs' },
          { name: '--nx-radius-surface', usage: 'Cards, popovers' },
          { name: '--nx-radius-overlay', usage: 'Dialogs and drawers' },
        ]}
        preview={(name) => (
          <div className={styles.radiusBox} style={{ borderRadius: `var(${name})` }} />
        )}
      />
    </FoundationPage>
  ),
};
