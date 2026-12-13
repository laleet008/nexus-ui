import type { Meta, StoryObj } from '@storybook/react-vite';
import { componentDocs } from '../../docs/componentDocs';
import { Heading, Text, type TextSize, type TextTone } from './Typography';

const meta = {
  title: 'Utilities/Typography',
  component: Text,
  subcomponents: { Heading },
  parameters: {
    docs: {
      description: {
        component: componentDocs({
          summary:
            '`Heading` and `Text` apply the type scale, weights and semantic tones. Heading `level` sets the document outline independently of its visual `size`.',
          whenToUse: [
            'Any visible copy: page titles, section headings, body text, captions and help text.',
            'Truncating long labels in constrained layouts (`truncate`).',
          ],
          whenNotToUse: [
            'Skipping heading levels to get a smaller font: keep the level and change `size` instead.',
            'Conveying meaning with tone alone: pair colour with text or an icon.',
          ],
          accessibility: [
            'Headings use real `h1`–`h6` elements so screen-reader users can navigate by heading.',
            'All sizes are rem-based and honour browser zoom and text-spacing overrides (WCAG 1.4.4, 1.4.12).',
            'Muted and subtle tones meet 4.5:1 contrast on default surfaces.',
            'Truncated text keeps its full content in the DOM; add a Tooltip or `title` when the hidden part matters.',
          ],
        }),
      },
    },
  },
  args: { children: 'The quick brown fox jumps over the lazy dog.' },
} satisfies Meta<typeof Text>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Headings: Story = {
  render: () => (
    <div>
      {([1, 2, 3, 4, 5, 6] as const).map((level) => (
        <Heading key={level} level={level}>
          Heading level {level}
        </Heading>
      ))}
    </div>
  ),
};

const SIZES: TextSize[] = ['2xs', 'xs', 'sm', 'md', 'lg', 'xl', '2xl', '3xl'];

export const Sizes: Story = {
  render: () => (
    <div>
      {SIZES.map((size) => (
        <Text key={size} size={size}>
          {size}: Design systems scale consistency.
        </Text>
      ))}
    </div>
  ),
};

const TONES: TextTone[] = ['default', 'muted', 'subtle', 'accent', 'success', 'warning', 'danger'];

export const Tones: Story = {
  render: () => (
    <div>
      {TONES.map((tone) => (
        <Text key={tone} tone={tone}>
          {tone} tone
        </Text>
      ))}
    </div>
  ),
};

export const Weights: Story = {
  render: () => (
    <div>
      <Text weight="regular">Regular</Text>
      <Text weight="medium">Medium</Text>
      <Text weight="semibold">Semibold</Text>
      <Text weight="bold">Bold</Text>
    </div>
  ),
};

export const Truncation: Story = {
  render: () => (
    <div style={{ maxInlineSize: '18rem' }}>
      <Text truncate>
        A single line that is far too long to fit inside the narrow container above.
      </Text>
      <Text truncate={2} tone="muted" size="sm">
        Clamped to two lines. Nexus UI keeps the full text in the DOM, so screen readers still read
        every word even though sighted users see an ellipsis.
      </Text>
    </div>
  ),
};

export const Monospace: Story = {
  args: { mono: true, children: 'INV-0042 · 1,024.00' },
};

export const VisualVersusSemantic: Story = {
  render: () => (
    <section>
      <Heading level={2} size="md" tone="muted" weight="medium">
        Small h2 used as an eyebrow
      </Heading>
      <Heading level={3} size="3xl">
        Large h3
      </Heading>
    </section>
  ),
};
