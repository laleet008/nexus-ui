import type { Meta, StoryObj } from '@storybook/react-vite';
import { componentDocs } from '../../docs/componentDocs';
import { Box, type BoxBackground } from './Box';

const meta = {
  title: 'Layout/Box',
  component: Box,
  parameters: {
    docs: {
      description: {
        component: componentDocs({
          summary:
            'A polymorphic element whose padding, margin, background, radius, shadow and border come from tokens. Higher-level layout components build on the same token props.',
          whenToUse: [
            'One-off containers that need token-based spacing or surfaces.',
            'Rendering semantic elements (`section`, `aside`, `article`) with design-system styling.',
          ],
          whenNotToUse: [
            'Arranging children in rows or columns: use Stack or Grid.',
            'Content cards with header and footer: use Card.',
          ],
          accessibility: [
            'Box adds no semantics. Choose the right element with `as` (for example `section` with an `aria-label`).',
            'Under forced colours, boxes with a shadow get an outline so the boundary stays visible.',
          ],
        }),
      },
    },
  },
  args: { padding: '6', background: 'subtle', radius: 'lg', children: 'A box with token padding' },
} satisfies Meta<typeof Box>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Elevated: Story = {
  args: {
    background: 'raised',
    shadow: 'md',
    border: true,
    children: 'Raised surface with a shadow',
  },
};

const BACKGROUNDS: BoxBackground[] = [
  'bg',
  'subtle',
  'muted',
  'surface',
  'raised',
  'sunken',
  'accent',
  'success',
  'warning',
  'danger',
  'info',
];

export const Backgrounds: Story = {
  render: () => (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(9rem, 1fr))',
        gap: 'var(--nx-space-3)',
      }}
    >
      {BACKGROUNDS.map((background) => (
        <Box key={background} padding="4" background={background} radius="md" border="subtle">
          {background}
        </Box>
      ))}
    </div>
  ),
};

export const LogicalSpacing: Story = {
  args: {
    paddingInline: '8',
    paddingBlock: '2',
    border: 'strong',
    children: 'Inline padding follows writing direction',
  },
  parameters: {
    docs: {
      description: {
        story: 'Switch the Direction toolbar to RTL: inline padding flips automatically.',
      },
    },
  },
};

export const AsSection: Story = {
  args: {
    as: 'section',
    'aria-label': 'Account summary',
    children: 'Rendered as a <section> landmark',
  },
};
