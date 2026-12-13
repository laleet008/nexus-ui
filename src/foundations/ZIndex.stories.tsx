import type { Meta, StoryObj } from '@storybook/react-vite';
import { Z_INDEX_TOKENS } from './catalog';
import { FoundationPage, TokenTable } from './TokenTable';
import styles from './foundations.module.css';

const meta = {
  title: 'Foundations/Z-index',
  tags: ['!autodocs'],
} satisfies Meta;

export default meta;

export const Layers: StoryObj<typeof meta> = {
  render: () => (
    <FoundationPage
      title="Z-index"
      intro="A fixed set of layers so overlays stack predictably: tooltips over toasts over popovers over dialogs. Never use a raw z-index number."
    >
      <TokenTable
        caption="Stacking layers"
        tokens={Z_INDEX_TOKENS}
        preview={(name) => (
          <div className={styles.zStack}>
            <span className={styles.zLayer}>{name.replace('--nx-z-', '')}</span>
          </div>
        )}
      />
    </FoundationPage>
  ),
};
