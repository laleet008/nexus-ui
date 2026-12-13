import type { Meta, StoryObj } from '@storybook/react-vite';
import { addDays, isWeekend } from 'date-fns';
import { useState } from 'react';
import { componentDocs } from '../../docs/componentDocs';
import { FormField } from '../FormField';
import { VStack } from '../Stack';
import { Text } from '../Typography';
import { DatePicker } from './DatePicker';

const meta = {
  title: 'Selection and dates/DatePicker',
  component: DatePicker,
  parameters: {
    docs: {
      description: {
        component: componentDocs({
          summary:
            'A date field that accepts typed dates in the locale’s format and opens a calendar dialog for browsing.',
          whenToUse: [
            'Any single date: deadlines, appointments, dates of birth (people can type it directly).',
          ],
          whenNotToUse: ['Choosing a start and end date together: use DateRangePicker.'],
          keyboard: [
            [
              'Typing + Enter / Tab',
              'Enter a date in the shown format (single-digit day and month are fine; ISO yyyy-mm-dd also works)',
            ],
            ['Alt + ↓', 'Open the calendar from the text field'],
            ['Arrows, Page Up/Down, Home/End', 'Move through the calendar (see Calendar)'],
            ['Enter / Space', 'Choose the focused date and close'],
            ['Escape', 'Close the calendar and return to the button'],
            ['Tab (in the dialog)', 'Move between month buttons, the grid and footer buttons'],
          ],
          accessibility: [
            'The text field is the primary input, so the calendar is optional (WCAG 2.5.7, 3.3.8). The expected format is linked as a description, not only a placeholder.',
            'Invalid or unavailable dates are announced with `role="alert"` and linked with `aria-describedby`.',
            'The calendar button names the current date ("Choose date, selected …") and opens a labelled dialog; focus moves to the selected day and returns to the button on close.',
            'A hidden input submits the value as ISO `yyyy-mm-dd` when `name` is set.',
          ],
        }),
      },
    },
  },
  decorators: [
    (Story) => <div style={{ maxInlineSize: '18rem', minBlockSize: '26rem' }}>{Story()}</div>,
  ],
} satisfies Meta<typeof DatePicker>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => (
    <FormField label="Due date">
      <DatePicker {...args} />
    </FormField>
  ),
};

export const Constrained: Story = {
  render: function ConstrainedStory(args) {
    const today = new Date();
    const [date, setDate] = useState<Date | null>(null);
    return (
      <VStack gap="3">
        <FormField label="Delivery date" description="Weekdays in the next 30 days.">
          <DatePicker
            {...args}
            value={date}
            onValueChange={setDate}
            min={addDays(today, 1)}
            max={addDays(today, 30)}
            isDateDisabled={isWeekend}
          />
        </FormField>
        <Text size="sm" tone="muted">
          Value: {date ? date.toDateString() : 'none'}
        </Text>
      </VStack>
    );
  },
};

export const Locales: Story = {
  render: () => (
    <VStack gap="4">
      <FormField label="US English">
        <DatePicker locale="en-US" defaultValue={new Date(2026, 6, 4)} />
      </FormField>
      <FormField label="German">
        <DatePicker locale="de-DE" defaultValue={new Date(2026, 6, 4)} />
      </FormField>
      <FormField label="Japanese">
        <DatePicker locale="ja-JP" defaultValue={new Date(2026, 6, 4)} />
      </FormField>
    </VStack>
  ),
};

export const Invalid: Story = {
  render: () => (
    <FormField label="Start date" error="The start date is required." required>
      <DatePicker />
    </FormField>
  ),
};

export const Disabled: Story = {
  render: () => (
    <FormField label="Start date" disabled>
      <DatePicker defaultValue={new Date()} />
    </FormField>
  ),
};
