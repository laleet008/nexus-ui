import type { Meta, StoryObj } from '@storybook/react-vite';
import { componentDocs } from '../../docs/componentDocs';
import { Box } from '../Box';
import { Container, type ContainerSize } from './Container';

const meta = {
  title: 'Layout/Container',
  component: Container,
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component: componentDocs({
          summary:
            'Centres page content at a maximum width with gutters that grow from 16px on mobile to 32px on wide screens.',
          whenToUse: [
            'Top-level page content so lines stay readable on wide monitors.',
            'Narrow forms and articles (`sm`, `md`).',
          ],
          whenNotToUse: [
            'Full-bleed sections such as hero images: use `size="full"` or no container.',
          ],
          accessibility: [
            'Render the main content area with `as="main"` to create a landmark.',
            'Widths are in rem, so containers grow with user font size and reflow at 400% zoom (WCAG 1.4.10).',
          ],
        }),
      },
    },
  },
  args: {
    children: (
      <Box padding="6" background="accent" radius="md">
        Content constrained by the container
      </Box>
    ),
  },
} satisfies Meta<typeof Container>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Sizes: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--nx-space-3)', paddingBlock: 'var(--nx-space-4)' }}>
      {(['sm', 'md', 'lg', 'xl', '2xl', 'full'] as ContainerSize[]).map((size) => (
        <Container key={size} size={size}>
          <Box padding="3" background="subtle" border radius="md">
            {size}
          </Box>
        </Container>
      ))}
    </div>
  ),
};

export const WithoutGutters: Story = { args: { disableGutters: true } };

export const MainLandmark: Story = { args: { as: 'main', size: 'md' } };
