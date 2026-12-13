import type { Meta, StoryObj } from '@storybook/react-vite';
import { componentDocs } from '../../docs/componentDocs';
import { Divider } from './Divider';

const meta = {
  title: 'Layout/Divider',
  component: Divider,
  parameters: {
    docs: {
      description: {
        component: componentDocs({
          summary:
            'A thin line that separates content horizontally or vertically, optionally with a label such as "or".',
          whenToUse: [
            'Separating groups in menus, toolbars and long forms.',
            'Labelled breaks between alternative actions ("Sign in with email — or — continue with SSO").',
          ],
          whenNotToUse: [
            'Adding space only: use Stack gap.',
            'Separating every list row: prefer List with dividers to keep markup lean.',
          ],
          accessibility: [
            'Exposed as `role="separator"`; vertical dividers add `aria-orientation="vertical"`.',
            'Set `decorative` when the line has no structural meaning so screen readers skip it.',
            'Labelled dividers read the label as text; the lines are hidden.',
            'Lines switch to `CanvasText` in forced-colours mode.',
          ],
        }),
      },
    },
  },
  args: {},
} satisfies Meta<typeof Divider>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Horizontal: Story = {
  render: (args) => (
    <div>
      <p>Section one</p>
      <Divider {...args} />
      <p>Section two</p>
    </div>
  ),
};

export const Dashed: Story = { ...Horizontal, args: { variant: 'dashed' } };

export const WithLabel: Story = { args: { label: 'or' } };

export const LabelPositions: Story = {
  render: () => (
    <div>
      <Divider label="Start" labelPosition="start" />
      <Divider label="Center" />
      <Divider label="End" labelPosition="end" />
    </div>
  ),
};

export const Vertical: Story = {
  render: () => (
    <div style={{ display: 'flex', alignItems: 'center' }}>
      <span>Edit</span>
      <Divider orientation="vertical" spacing="3" />
      <span>Share</span>
      <Divider orientation="vertical" spacing="3" />
      <span>Delete</span>
    </div>
  ),
};
