import type { Meta, StoryObj } from '@storybook/react-vite';
import { addDays, isWeekend } from 'date-fns';
import { useState } from 'react';
import { componentDocs } from '../../docs/componentDocs';
import { VStack } from '../Stack';
import { Text } from '../Typography';
import { Calendar, RangeCalendar } from './Calendar';
import type { DateRange } from './dateUtils';

const keyboard: [string, string][] = [
  ['← / →', 'Previous / next day (mirrored in RTL)'],
  ['↑ / ↓', 'Same day in the previous / next week'],
  ['Home / End', 'First / last day of the week'],
  ['Page Up / Page Down', 'Same day in the previous / next month'],
  ['Shift + Page Up / Page Down', 'Same day in the previous / next year'],
  ['Enter / Space', 'Select the focused date'],
];

const meta = {
  title: 'Selection and dates/Calendar',
  component: Calendar,
  parameters: {
    docs: {
      description: {
        component: componentDocs({
          summary:
            'A month grid for choosing a date or a range. DatePicker and DateRangePicker show it in a panel; it can also sit inline on a page.',
          whenToUse: [
            'Choosing dates where the day of the week or nearby dates matter (bookings, scheduling).',
          ],
          whenNotToUse: [
            'Dates far in the past such as birthdays: typing is faster, so use DatePicker’s text field or three inputs.',
          ],
          keyboard,
          accessibility: [
            'Follows the WAI-ARIA date picker grid: a `role="grid"` per month, labelled by its month heading, with one tab stop on the focused day.',
            'Each day is named with the full date ("Monday, 14 December 2026"); today has `aria-current="date"` and selected days `aria-selected`.',
            'Unavailable days stay focusable with `aria-disabled` and a strike-through, so the reason they cannot be chosen is not colour alone.',
            'The month heading is a polite live region, so paging through months is announced.',
          ],
        }),
      },
    },
  },
} satisfies Meta<typeof Calendar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { args: { 'aria-label': 'Choose a date' } };

export const WithConstraints: Story = {
  render: function ConstraintsStory() {
    const [date, setDate] = useState<Date | null>(null);
    const today = new Date();
    return (
      <VStack gap="3" align="start">
        <Calendar
          aria-label="Delivery date"
          value={date}
          onValueChange={setDate}
          min={addDays(today, 1)}
          max={addDays(today, 45)}
          isDateDisabled={isWeekend}
        />
        <Text size="sm" tone="muted">
          Weekdays only, from tomorrow up to 45 days ahead. Selected:{' '}
          {date ? date.toDateString() : 'none'}
        </Text>
      </VStack>
    );
  },
};

export const TwoMonthRange: Story = {
  render: function RangeStory() {
    const [range, setRange] = useState<DateRange>({ start: null, end: null });
    return (
      <VStack gap="3" align="start">
        <RangeCalendar
          aria-label="Stay dates"
          numberOfMonths={2}
          value={range}
          onValueChange={setRange}
        />
        <Text size="sm" tone="muted">
          {range.start ? range.start.toDateString() : 'Pick a start date'}
          {range.end ? ` → ${range.end.toDateString()}` : ''}
        </Text>
      </VStack>
    );
  },
};

export const Localised: Story = {
  render: () => (
    <VStack gap="6" align="start">
      <Calendar aria-label="Datum" locale="de-DE" />
      <Calendar aria-label="التاريخ" locale="ar-EG" dir="rtl" />
    </VStack>
  ),
};
