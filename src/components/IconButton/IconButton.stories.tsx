import type { Meta, StoryObj } from '@storybook/react-vite';
import { componentDocs } from '../../docs/componentDocs';
import {
  BellIcon,
  CloseIcon,
  CopyIcon,
  EditIcon,
  MoreIcon,
  SettingsIcon,
  TrashIcon,
} from '../../icons';
import { IconButton } from './IconButton';

const row = { display: 'flex', gap: 'var(--nx-space-2)', alignItems: 'center' } as const;

const meta = {
  title: 'Inputs/IconButton',
  component: IconButton,
  parameters: {
    docs: {
      description: {
        component: componentDocs({
          summary:
            'A compact button that shows only an icon. A `label` is required and becomes the accessible name and native tooltip.',
          whenToUse: [
            'Toolbars, table rows and headers where space is tight and the icon is widely understood.',
          ],
          whenNotToUse: ['Primary actions or uncommon actions: a visible text label is clearer.'],
          keyboard: [
            ['Enter', 'Activates the button'],
            ['Space', 'Activates the button'],
          ],
          accessibility: [
            'The icon is hidden from assistive technology; `label` provides the name (WCAG 4.1.2).',
            'The same label is used as the `title`, so pointer users get a hint too.',
            'Default size is 40×40 px; `xs` is the 24×24 px minimum target size (WCAG 2.5.8).',
          ],
        }),
      },
    },
  },
  args: { label: 'Settings', icon: <SettingsIcon /> },
} satisfies Meta<typeof IconButton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Variants: Story = {
  render: () => (
    <div style={row}>
      <IconButton label="Edit" icon={<EditIcon />} variant="ghost" />
      <IconButton label="Copy" icon={<CopyIcon />} variant="secondary" />
      <IconButton label="Notifications" icon={<BellIcon />} variant="outline" />
      <IconButton label="Settings" icon={<SettingsIcon />} variant="primary" />
      <IconButton label="Delete" icon={<TrashIcon />} variant="danger" />
    </div>
  ),
};

export const Sizes: Story = {
  render: () => (
    <div style={row}>
      {(['xs', 'sm', 'md', 'lg'] as const).map((size) => (
        <IconButton
          key={size}
          size={size}
          label={`More (${size})`}
          icon={<MoreIcon />}
          variant="secondary"
        />
      ))}
    </div>
  ),
};

export const Circle: Story = {
  args: { shape: 'circle', variant: 'secondary', label: 'Close', icon: <CloseIcon /> },
};

export const Loading: Story = { args: { loading: true, variant: 'secondary' } };

export const Disabled: Story = { args: { disabled: true, variant: 'secondary' } };
