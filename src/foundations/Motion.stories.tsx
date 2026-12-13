import type { Meta, StoryObj } from '@storybook/react-vite';
import { DURATION_TOKENS, EASING_TOKENS } from './catalog';
import { FoundationPage, TokenTable } from './TokenTable';
import styles from './foundations.module.css';

const meta = {
  title: 'Foundations/Motion',
  tags: ['!autodocs'],
} satisfies Meta;

export default meta;

function Demo({ duration, easing }: { duration: string; easing: string }) {
  return (
    <div className={styles.motionTrack}>
      <div
        className={styles.motionDot}
        style={{ transition: `inset-inline-start var(${duration}) var(${easing})` }}
      />
    </div>
  );
}

export const Tokens: StoryObj<typeof meta> = {
  render: () => (
    <FoundationPage
      title="Motion"
      intro="Hover a track to play it. Every duration collapses to near zero when the OS requests reduced motion or the Motion toolbar is set to Reduced, so animations never block or distract."
    >
      <TokenTable
        caption="Durations"
        tokens={DURATION_TOKENS}
        preview={(name) => <Demo duration={name} easing="--nx-ease-standard" />}
      />
      <TokenTable
        caption="Easing"
        tokens={EASING_TOKENS}
        preview={(name) => <Demo duration="--nx-duration-slower" easing={name} />}
      />
    </FoundationPage>
  ),
};
