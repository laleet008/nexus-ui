import type { Meta, StoryObj } from '@storybook/react-vite';
import { SPACING_TOKENS } from './catalog';
import { FoundationPage, TokenTable } from './TokenTable';
import styles from './foundations.module.css';

const meta = {
  title: 'Foundations/Spacing',
  tags: ['!autodocs'],
} satisfies Meta;

export default meta;

export const Scale: StoryObj<typeof meta> = {
  render: () => (
    <FoundationPage
      title="Spacing"
      intro="A 4px-based scale in rem so spacing grows with the user's font size. Use it for padding, gaps and margins."
    >
      <TokenTable
        caption="Spacing scale"
        tokens={SPACING_TOKENS.map((name) => ({ name }))}
        preview={(name) => <div className={styles.bar} style={{ inlineSize: `var(${name})` }} />}
      />
    </FoundationPage>
  ),
};
