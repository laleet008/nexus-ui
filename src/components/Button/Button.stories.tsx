import type { Meta, StoryObj } from '@storybook/react-vite';
import { componentDocs } from '../../docs/componentDocs';
import { ArrowDownIcon, ChevronRightIcon, PlusIcon, TrashIcon } from '../../icons';
import { Button } from './Button';
import type { ButtonSize, ButtonVariant } from './buttonContext';

const VARIANTS: ButtonVariant[] = ['primary', 'secondary', 'outline', 'ghost', 'danger', 'link'];
const SIZES: ButtonSize[] = ['xs', 'sm', 'md', 'lg'];

const row = {
  display: 'flex',
  flexWrap: 'wrap',
  gap: 'var(--nx-space-3)',
  alignItems: 'center',
} as const;

const meta = {
  title: 'Inputs/Button',
  component: Button,
  parameters: {
    docs: {
      description: {
        component: componentDocs({
          summary:
            'Triggers an action. Six variants express emphasis; `loading` keeps the button focusable while blocking repeat submissions.',
          whenToUse: [
            '`primary` for the single most important action in a view.',
            '`secondary` and `outline` for supporting actions; `ghost` in toolbars and dense UI.',
            '`danger` for destructive actions, ideally confirmed with AlertDialog.',
          ],
          whenNotToUse: [
            'Navigation to another page: use Link (or `as="a"` when it must look like a button).',
            'Icon-only actions: use IconButton so an accessible label is required.',
          ],
          keyboard: [
            ['Enter', 'Activates the button'],
            ['Space', 'Activates the button'],
            ['Tab', 'Moves focus to the next control (including loading buttons)'],
          ],
          accessibility: [
            'Renders a native `<button type="button">`, so it never submits a form by accident.',
            'Loading sets `aria-busy` and `aria-disabled` instead of `disabled`, so focus is not lost mid-action.',
            'Minimum target size is 24×24 px at the `xs` size and 40×40 px by default (WCAG 2.5.8).',
            'Disabled buttons use the `GrayText` system colour in forced-colours mode.',
          ],
        }),
      },
    },
  },
  args: { children: 'Button', variant: 'secondary', size: 'md' },
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Primary: Story = { args: { variant: 'primary', children: 'Save changes' } };

export const Variants: Story = {
  render: () => (
    <div style={row}>
      {VARIANTS.map((variant) => (
        <Button key={variant} variant={variant}>
          {variant}
        </Button>
      ))}
    </div>
  ),
};

export const Sizes: Story = {
  render: () => (
    <div style={row}>
      {SIZES.map((size) => (
        <Button key={size} size={size} variant="primary">
          Size {size}
        </Button>
      ))}
    </div>
  ),
};

export const WithIcons: Story = {
  render: () => (
    <div style={row}>
      <Button variant="primary" startIcon={<PlusIcon />}>
        New project
      </Button>
      <Button endIcon={<ChevronRightIcon data-directional />}>Continue</Button>
      <Button variant="danger" startIcon={<TrashIcon />}>
        Delete
      </Button>
      <Button variant="ghost" endIcon={<ArrowDownIcon />}>
        Export
      </Button>
    </div>
  ),
};

export const Loading: Story = {
  render: () => (
    <div style={row}>
      <Button variant="primary" loading>
        Save
      </Button>
      <Button loading loadingText="Uploading…">
        Upload
      </Button>
      <Button variant="danger" loading size="lg">
        Delete
      </Button>
    </div>
  ),
};

export const Disabled: Story = {
  render: () => (
    <div style={row}>
      {VARIANTS.map((variant) => (
        <Button key={variant} variant={variant} disabled>
          {variant}
        </Button>
      ))}
    </div>
  ),
};

export const FullWidth: Story = {
  args: { fullWidth: true, variant: 'primary', children: 'Create account' },
  decorators: [(Story) => <div style={{ maxInlineSize: '24rem' }}>{Story()}</div>],
};

export const AsLink: Story = {
  args: { as: 'a', href: '#pricing', variant: 'outline', children: 'See pricing' },
};
