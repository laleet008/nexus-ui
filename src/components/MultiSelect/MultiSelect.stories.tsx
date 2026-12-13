import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { componentDocs } from '../../docs/componentDocs';
import type { ListboxOption } from '../../primitives/listbox';
import { FormField } from '../FormField';
import { VStack } from '../Stack';
import { Text } from '../Typography';
import { MultiSelect } from './MultiSelect';

const labels: ListboxOption[] = [
  { value: 'bug', label: 'Bug', description: 'Something is broken' },
  { value: 'feature', label: 'Feature', description: 'New functionality' },
  { value: 'docs', label: 'Documentation' },
  { value: 'a11y', label: 'Accessibility' },
  { value: 'perf', label: 'Performance' },
  { value: 'design', label: 'Design' },
  { value: 'security', label: 'Security' },
  { value: 'wontfix', label: 'Won’t fix', disabled: true },
];

const people: ListboxOption[] = [
  { value: 'ada', label: 'Ada Lovelace', group: 'Engineering' },
  { value: 'grace', label: 'Grace Hopper', group: 'Engineering' },
  { value: 'alan', label: 'Alan Turing', group: 'Engineering' },
  { value: 'susan', label: 'Susan Kare', group: 'Design' },
  { value: 'dieter', label: 'Dieter Rams', group: 'Design' },
  { value: 'katherine', label: 'Katherine Johnson', group: 'Research' },
];

const meta = {
  title: 'Selection and dates/MultiSelect',
  component: MultiSelect,
  parameters: {
    docs: {
      description: {
        component: componentDocs({
          summary:
            'Choose several options from a filterable list. Selections show as chips inside the field, and the list stays open while picking.',
          whenToUse: [
            'Tagging or assigning several values from a long list (labels, people, skills).',
          ],
          whenNotToUse: [
            'A handful of options that fit on screen: a CheckboxGroup shows them all.',
            'Only one value is allowed: use Select or Combobox.',
          ],
          keyboard: [
            ['Typing', 'Filter the list'],
            ['↓ / ↑', 'Open the list, or move through options'],
            ['Page Up / Page Down', 'Move 10 options'],
            ['Enter', 'Add or remove the highlighted option (the list stays open)'],
            ['Backspace (empty input)', 'Remove the last selected option'],
            ['Escape', 'Close the list; press again to clear the typed text'],
            ['Tab', 'Close the list and move on'],
          ],
          accessibility: [
            'The input is a WAI-ARIA combobox controlling a listbox with `aria-multiselectable="true"`; each option exposes `aria-selected` and shows a checkbox.',
            'The current selection is linked to the input as a description ("3 selected: …"), and additions and removals are announced.',
            'Chip remove buttons are pointer shortcuts; from the keyboard, toggle options in the list or press Backspace.',
            'When `maxSelected` is reached, other options become `aria-disabled` and the list footer explains why.',
          ],
        }),
      },
    },
  },
  args: { options: labels, 'aria-label': 'Labels' },
  decorators: [
    (Story) => <div style={{ maxInlineSize: '24rem', minBlockSize: '22rem' }}>{Story()}</div>,
  ],
} satisfies Meta<typeof MultiSelect>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => (
    <FormField label="Labels" description="Add every label that applies.">
      <MultiSelect
        {...args}
        aria-label={undefined}
        placeholder="Add labels"
        defaultValue={['bug', 'a11y']}
      />
    </FormField>
  ),
};

export const GroupedPeople: Story = {
  args: { options: people, 'aria-label': 'Reviewers', placeholder: 'Add reviewers' },
};

export const MaxSelected: Story = {
  args: { maxSelected: 3, defaultValue: ['bug', 'docs'] },
};

export const CollapsedChips: Story = {
  args: { maxVisibleChips: 2, defaultValue: ['bug', 'feature', 'docs', 'a11y', 'perf'] },
};

export const Controlled: Story = {
  render: function ControlledStory(args) {
    const [value, setValue] = useState<string[]>(['design']);
    return (
      <VStack gap="3">
        <MultiSelect {...args} value={value} onValueChange={setValue} />
        <Text size="sm" tone="muted">
          Value: {value.length ? value.join(', ') : 'none'}
        </Text>
      </VStack>
    );
  },
};

export const Invalid: Story = {
  render: (args) => (
    <FormField label="Labels" error="Add at least one label." required>
      <MultiSelect {...args} aria-label={undefined} />
    </FormField>
  ),
};

export const Disabled: Story = { args: { disabled: true, defaultValue: ['perf', 'security'] } };
