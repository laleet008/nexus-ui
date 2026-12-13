import type { Meta, StoryObj } from '@storybook/react-vite';
import { FONT_SIZE_TOKENS, FONT_WEIGHT_TOKENS, LINE_HEIGHT_TOKENS } from './catalog';
import { FoundationPage, TokenTable } from './TokenTable';

const meta = {
  title: 'Foundations/Typography',
  tags: ['!autodocs'],
} satisfies Meta;

export default meta;

export const Type: StoryObj<typeof meta> = {
  render: () => (
    <FoundationPage
      title="Typography"
      intro="Sizes are in rem and respect browser zoom and text-size settings. Headings use a tight letter spacing; body text uses the normal line height for readability."
    >
      <TokenTable
        caption="Font families"
        tokens={[
          { name: '--nx-font-sans', usage: 'Interface and body text' },
          { name: '--nx-font-mono', usage: 'Code, keyboard keys, tabular data' },
        ]}
        preview={(name) => <span style={{ fontFamily: `var(${name})` }}>Nexus 0123</span>}
      />
      <TokenTable
        caption="Font sizes"
        tokens={FONT_SIZE_TOKENS.map((name) => ({ name }))}
        preview={(name) => <span style={{ fontSize: `var(${name})` }}>Aa</span>}
      />
      <TokenTable
        caption="Font weights"
        tokens={FONT_WEIGHT_TOKENS.map((name) => ({ name }))}
        preview={(name) => <span style={{ fontWeight: `var(${name})` }}>The quick fox</span>}
      />
      <TokenTable
        caption="Line heights"
        tokens={LINE_HEIGHT_TOKENS.map((name) => ({ name }))}
        preview={(name) => (
          <p style={{ lineHeight: `var(${name})`, margin: 0, maxInlineSize: '20ch' }}>
            Two lines of sample text to show leading.
          </p>
        )}
      />
    </FoundationPage>
  ),
};
