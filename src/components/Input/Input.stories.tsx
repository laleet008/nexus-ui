import type { Meta, StoryObj } from '@storybook/react-vite';
import { componentDocs } from '../../docs/componentDocs';
import { SearchIcon, UserIcon } from '../../icons';
import { FormField } from '../FormField';
import { Input } from './Input';

const meta = {
  title: 'Inputs/Input',
  component: Input,
  parameters: {
    docs: {
      description: {
        component: componentDocs({
          summary:
            'A single-line text field. Place it inside FormField to get a label, help text and error message wired up automatically.',
          whenToUse: ['Short free-form text: names, emails, URLs, amounts with a unit adornment.'],
          whenNotToUse: [
            'Multi-line text: use Textarea.',
            'Numbers with stepping: use NumberInput. Passwords: PasswordInput. Search: SearchInput.',
            'Choosing from a known list: use Select or Combobox.',
          ],
          keyboard: [['Tab', 'Moves focus into and out of the field']],
          accessibility: [
            'Always label the input, through FormField or `aria-label` when a visible label is impossible.',
            'Errors set `aria-invalid` and are linked through `aria-describedby`; the border also changes style in forced-colours mode, so state is not shown by colour alone.',
            'Use `autoComplete` tokens (for example `email`, `given-name`) to help users fill forms (WCAG 1.3.5).',
            'Placeholder text is not a label; it disappears while typing.',
          ],
        }),
      },
    },
  },
  args: { placeholder: 'Ada Lovelace' },
  render: (args) => (
    <div style={{ maxInlineSize: '22rem' }}>
      <FormField label="Full name">
        <Input {...args} />
      </FormField>
    </div>
  ),
} satisfies Meta<typeof Input>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Sizes: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--nx-space-3)', maxInlineSize: '22rem' }}>
      <Input aria-label="Small" size="sm" placeholder="Small" />
      <Input aria-label="Medium" placeholder="Medium" />
      <Input aria-label="Large" size="lg" placeholder="Large" />
    </div>
  ),
};

export const WithAdornments: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--nx-space-4)', maxInlineSize: '22rem' }}>
      <FormField label="Username">
        <Input startAdornment={<UserIcon />} placeholder="ada" />
      </FormField>
      <FormField label="Price" description="Excluding VAT">
        <Input startAdornment="€" endAdornment="EUR" inputMode="decimal" placeholder="0.00" />
      </FormField>
      <FormField label="Website">
        <Input startAdornment="https://" placeholder="example.com" type="url" />
      </FormField>
      <FormField label="Find" hideLabel>
        <Input startAdornment={<SearchIcon />} placeholder="Find…" />
      </FormField>
    </div>
  ),
};

export const Invalid: Story = {
  render: () => (
    <div style={{ maxInlineSize: '22rem' }}>
      <FormField label="Email" required error="Enter an email address like name@example.com">
        <Input type="email" defaultValue="ada@" autoComplete="email" />
      </FormField>
    </div>
  ),
};

export const Disabled: Story = { args: { disabled: true, defaultValue: 'Read only for now' } };

export const ReadOnly: Story = { args: { readOnly: true, defaultValue: 'INV-2048' } };

export const Empty: Story = { args: { placeholder: '' } };
