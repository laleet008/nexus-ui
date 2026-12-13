import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { componentDocs } from '../../docs/componentDocs';
import { GlobeIcon } from '../../icons';
import { FormField } from '../FormField';
import { VStack } from '../Stack';
import { Text } from '../Typography';
import { Select } from './Select';
import type { ListboxOption } from '../../primitives/listbox';

const roles: ListboxOption[] = [
  { value: 'viewer', label: 'Viewer', description: 'Can view dashboards and reports' },
  { value: 'editor', label: 'Editor', description: 'Can create and edit content' },
  { value: 'admin', label: 'Admin', description: 'Full access, including billing' },
  { value: 'owner', label: 'Owner', description: 'Only one per workspace', disabled: true },
];

const timezones: ListboxOption[] = [
  { value: 'Europe/London', label: 'London', description: 'GMT+0', group: 'Europe' },
  { value: 'Europe/Paris', label: 'Paris', description: 'GMT+1', group: 'Europe' },
  { value: 'Europe/Athens', label: 'Athens', description: 'GMT+2', group: 'Europe' },
  { value: 'America/New_York', label: 'New York', description: 'GMT−5', group: 'Americas' },
  { value: 'America/Chicago', label: 'Chicago', description: 'GMT−6', group: 'Americas' },
  { value: 'America/Los_Angeles', label: 'Los Angeles', description: 'GMT−8', group: 'Americas' },
  { value: 'Asia/Kolkata', label: 'Kolkata', description: 'GMT+5:30', group: 'Asia' },
  { value: 'Asia/Tokyo', label: 'Tokyo', description: 'GMT+9', group: 'Asia' },
];

const meta = {
  title: 'Selection and dates/Select',
  component: Select,
  parameters: {
    docs: {
      description: {
        component: componentDocs({
          summary:
            'Choose one option from a list that opens in a popup. Supports descriptions, icons, groups, typeahead and form submission.',
          whenToUse: [
            'Choosing one value from about 5–15 known options.',
            'Space is tight and the options do not need to be visible all the time.',
          ],
          whenNotToUse: [
            'Fewer than 5 options: a RadioGroup shows them all at once.',
            'Long lists people search through: use Combobox.',
            'Choosing several values: use MultiSelect or a CheckboxGroup.',
          ],
          keyboard: [
            ['Enter / Space / ↓ / ↑', 'Open the list (on the selected option)'],
            ['↓ / ↑', 'Move through options, skipping disabled ones'],
            ['Home / End', 'First / last option (also opens the list)'],
            ['Page Up / Page Down', 'Move 10 options'],
            ['Letters', 'Jump to the next option starting with the typed text'],
            ['Enter / Space / Alt + ↑', 'Select the highlighted option and close'],
            ['Tab', 'Select the highlighted option and move on'],
            ['Escape', 'Close without changing the value'],
          ],
          accessibility: [
            'Implements the WAI-ARIA select-only combobox: the trigger has `role="combobox"` and keeps focus; `aria-activedescendant` points at the highlighted option.',
            'The listbox is named by the same label as the trigger; groups use `role="group"` with a visible heading.',
            'Disabled options stay visible with `aria-disabled` so people know they exist.',
            'Selected options are marked with `aria-selected` and a check icon, not colour alone.',
          ],
        }),
      },
    },
  },
  args: { options: roles, 'aria-label': 'Role' },
  decorators: [
    (Story) => <div style={{ maxInlineSize: '20rem', minBlockSize: '18rem' }}>{Story()}</div>,
  ],
} satisfies Meta<typeof Select>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => (
    <FormField label="Role" description="What this person can do in the workspace.">
      <Select {...args} aria-label={undefined} placeholder="Choose a role" />
    </FormField>
  ),
};

export const Grouped: Story = {
  args: { options: timezones, defaultValue: 'Europe/London', 'aria-label': 'Timezone' },
};

export const WithIcons: Story = {
  args: {
    'aria-label': 'Language',
    defaultValue: 'en',
    options: [
      { value: 'en', label: 'English', icon: <GlobeIcon /> },
      { value: 'fr', label: 'Français', icon: <GlobeIcon /> },
      { value: 'de', label: 'Deutsch', icon: <GlobeIcon /> },
      { value: 'ja', label: '日本語', icon: <GlobeIcon /> },
    ],
  },
};

export const Sizes: Story = {
  render: (args) => (
    <VStack gap="3">
      <Select {...args} aria-label="Small" size="sm" />
      <Select {...args} aria-label="Medium" size="md" />
      <Select {...args} aria-label="Large" size="lg" />
    </VStack>
  ),
};

export const Controlled: Story = {
  render: function ControlledStory(args) {
    const [value, setValue] = useState<string | null>('editor');
    return (
      <VStack gap="3">
        <Select {...args} value={value} onValueChange={setValue} />
        <Text size="sm" tone="muted">
          Value: {value ?? 'none'}
        </Text>
      </VStack>
    );
  },
};

export const Invalid: Story = {
  render: (args) => (
    <FormField label="Role" error="Choose a role to continue." required>
      <Select {...args} aria-label={undefined} />
    </FormField>
  ),
};

export const Disabled: Story = { args: { disabled: true, defaultValue: 'viewer' } };

export const Empty: Story = {
  args: { options: [], emptyMessage: 'No roles are available yet.', placeholder: 'No roles' },
};
