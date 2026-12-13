import type { Meta, StoryObj } from '@storybook/react-vite';
import { componentDocs } from '../../docs/componentDocs';
import { Box } from '../Box';
import { HStack, Stack, VStack } from './Stack';

function Item({ label }: { label: string }) {
  return (
    <Box padding="3" background="accent" radius="md">
      {label}
    </Box>
  );
}

const items = (
  <>
    <Item label="One" />
    <Item label="Two" />
    <Item label="Three" />
  </>
);

const meta = {
  title: 'Layout/Stack',
  component: Stack,
  subcomponents: { HStack, VStack },
  parameters: {
    docs: {
      description: {
        component: componentDocs({
          summary:
            'Lays children out in a row or column with a token gap. `direction` and `gap` accept breakpoint maps for responsive layouts.',
          whenToUse: [
            'Vertical rhythm between form fields, paragraphs or cards.',
            'Toolbars and button rows (`HStack`).',
            'Layouts that switch from column on mobile to row on wider screens.',
          ],
          whenNotToUse: ['Two-dimensional layouts with aligned columns: use Grid.'],
          accessibility: [
            'Stack only changes layout. Visual order always matches DOM order unless you choose a `*-reverse` direction; avoid reversing interactive content (WCAG 1.3.2, 2.4.3).',
            'Render lists with `as="ul"` and `li` children so screen readers announce item counts.',
          ],
        }),
      },
    },
  },
  args: { gap: '3', children: items },
} satisfies Meta<typeof Stack>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Column: Story = {};

export const Row: Story = { args: { direction: 'row' } };

export const Responsive: Story = {
  args: { direction: { base: 'column', md: 'row' }, gap: { base: '2', md: '6' } },
  parameters: {
    docs: {
      description: { story: 'Column on small screens, row from the md breakpoint (48rem).' },
    },
  },
};

export const WithDividers: Story = { args: { dividers: true, gap: '6' } };

export const RowDividers: Story = { args: { direction: 'row', dividers: true, gap: '6' } };

export const Wrapping: Story = {
  render: () => (
    <HStack wrap gap="2" style={{ maxInlineSize: '16rem' }}>
      {Array.from({ length: 9 }, (_, index) => (
        <Item key={index} label={`Tag ${String(index + 1)}`} />
      ))}
    </HStack>
  ),
};

export const Justify: Story = {
  render: () => (
    <VStack gap="4">
      {(['start', 'center', 'end', 'between'] as const).map((justify) => (
        <HStack
          key={justify}
          justify={justify}
          gap="2"
          style={{ border: 'var(--nx-border-width-thin) dashed var(--nx-color-border)' }}
        >
          <Item label={justify} />
          <Item label="B" />
        </HStack>
      ))}
    </VStack>
  ),
};

export const AsList: Story = {
  render: () => (
    <Stack as="ul" gap="2" style={{ paddingInlineStart: 'var(--nx-space-5)' }}>
      <li>Semantic list item one</li>
      <li>Semantic list item two</li>
    </Stack>
  ),
};
