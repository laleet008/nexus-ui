import type { Meta, StoryObj } from '@storybook/react-vite';
import { componentDocs } from '../../docs/componentDocs';
import { Spinner, type SpinnerSize } from './Spinner';

const meta = {
  title: 'Feedback/Spinner',
  component: Spinner,
  parameters: {
    docs: {
      description: {
        component: componentDocs({
          summary:
            'An indeterminate loading indicator for short waits where progress cannot be measured.',
          whenToUse: [
            'Loading a small region or a single action (inside a Button via its `loading` prop).',
          ],
          whenNotToUse: [
            'Measurable progress such as uploads: use Progress.',
            'Loading whole layouts: use Skeleton so the page structure is visible.',
          ],
          accessibility: [
            'Renders `role="status"` with a visually hidden label, so the label is announced politely.',
            'Use `decorative` when a parent already announces the busy state (for example `aria-busy` on a button).',
            'Under reduced motion the rotation slows to a third of its speed instead of stopping, so it still reads as activity.',
          ],
        }),
      },
    },
  },
  args: { label: 'Loading' },
} satisfies Meta<typeof Spinner>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Sizes: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: 'var(--nx-space-4)', alignItems: 'center' }}>
      {(['xs', 'sm', 'md', 'lg', 'xl'] as SpinnerSize[]).map((size) => (
        <Spinner key={size} size={size} label={`Loading (${size})`} />
      ))}
    </div>
  ),
};

export const Tones: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: 'var(--nx-space-4)', alignItems: 'center' }}>
      <Spinner tone="accent" label="Accent" />
      <Spinner tone="muted" label="Muted" />
      <span style={{ color: 'var(--nx-color-danger-fg)' }}>
        <Spinner tone="current" label="Inherits colour" />
      </span>
    </div>
  ),
};

export const WithVisibleText: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: 'var(--nx-space-2)', alignItems: 'center' }}>
      <Spinner size="sm" decorative />
      <span>Fetching invoices…</span>
    </div>
  ),
};
