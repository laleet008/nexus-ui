import type { Meta, StoryObj } from '@storybook/react-vite';
import { addDays, endOfMonth, startOfDay, startOfMonth, subDays } from 'date-fns';
import { useState } from 'react';
import { componentDocs } from '../../docs/componentDocs';
import type { DateRange } from '../Calendar';
import { FormField } from '../FormField';
import { VStack } from '../Stack';
import { Text } from '../Typography';
import { DateRangePicker, type DateRangePreset } from './DateRangePicker';

const presets: DateRangePreset[] = [
  {
    label: 'Today',
    getRange: () => ({ start: startOfDay(new Date()), end: startOfDay(new Date()) }),
  },
  {
    label: 'Last 7 days',
    getRange: () => ({ start: subDays(startOfDay(new Date()), 6), end: startOfDay(new Date()) }),
  },
  {
    label: 'Last 30 days',
    getRange: () => ({ start: subDays(startOfDay(new Date()), 29), end: startOfDay(new Date()) }),
  },
  {
    label: 'This month',
    getRange: () => ({ start: startOfMonth(new Date()), end: startOfDay(endOfMonth(new Date())) }),
  },
];

const meta = {
  title: 'Selection and dates/DateRangePicker',
  component: DateRangePicker,
  parameters: {
    docs: {
      description: {
        component: componentDocs({
          summary:
            'Two date fields for a start and end date, with a two-month range calendar and optional presets.',
          whenToUse: ['Report periods, bookings, leave requests: any start and end date pair.'],
          whenNotToUse: ['A single date: use DatePicker.'],
          keyboard: [
            ['Typing + Enter / Tab', 'Enter either date in the shown format'],
            ['Alt + ↓', 'Open the calendar from either field'],
            ['Arrows, Page Up/Down, Home/End', 'Move through the calendar (see Calendar)'],
            [
              'Enter / Space',
              'Choose the start date, then the end date (the dialog closes after the end)',
            ],
            ['Escape', 'Close the calendar without changing the range'],
          ],
          accessibility: [
            'The fields are grouped and named by the field label; each has its own name ("Start date", "End date").',
            'A polite status line in the dialog says which end is being chosen next.',
            'An end date before the start date is reported with `role="alert"` and both fields are marked invalid.',
            'The calendar shows one month on narrow screens so it fits without horizontal scrolling (WCAG 1.4.10).',
          ],
        }),
      },
    },
  },
  decorators: [
    (Story) => <div style={{ maxInlineSize: '24rem', minBlockSize: '28rem' }}>{Story()}</div>,
  ],
} satisfies Meta<typeof DateRangePicker>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => (
    <FormField label="Report period">
      <DateRangePicker {...args} />
    </FormField>
  ),
};

export const WithPresets: Story = {
  render: function PresetsStory(args) {
    const [range, setRange] = useState<DateRange>({ start: null, end: null });
    return (
      <VStack gap="3">
        <FormField label="Activity period">
          <DateRangePicker {...args} presets={presets} value={range} onValueChange={setRange} />
        </FormField>
        <Text size="sm" tone="muted">
          {range.start && range.end
            ? `${range.start.toDateString()} → ${range.end.toDateString()}`
            : 'No complete range yet'}
        </Text>
      </VStack>
    );
  },
};

export const FutureOnly: Story = {
  render: (args) => (
    <FormField label="Check-in and check-out" description="Bookings open up to a year ahead.">
      <DateRangePicker
        {...args}
        min={new Date()}
        max={addDays(new Date(), 365)}
        startLabel="Check-in"
        endLabel="Check-out"
      />
    </FormField>
  ),
};

export const Invalid: Story = {
  render: (args) => (
    <FormField label="Leave dates" error="Choose your leave dates." required>
      <DateRangePicker {...args} />
    </FormField>
  ),
};

export const Disabled: Story = {
  render: (args) => (
    <FormField label="Leave dates" disabled>
      <DateRangePicker
        {...args}
        defaultValue={{ start: new Date(), end: addDays(new Date(), 4) }}
      />
    </FormField>
  ),
};
