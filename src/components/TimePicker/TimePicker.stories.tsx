import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { componentDocs } from '../../docs/componentDocs';
import { FormField } from '../FormField';
import { HStack, VStack } from '../Stack';
import { Text } from '../Typography';
import { TimePicker } from './TimePicker';

const meta = {
  title: 'Selection and dates/TimePicker',
  component: TimePicker,
  parameters: {
    docs: {
      description: {
        component: componentDocs({
          summary:
            'A time field with suggestions every few minutes. Typed times in many forms are understood and stored as "HH:mm".',
          whenToUse: ['Meeting times, opening hours, reminders.'],
          whenNotToUse: ['Durations ("2 hours 30 minutes"): use NumberInput fields with units.'],
          keyboard: [
            ['Typing', 'Filter suggestions; "930", "9:30 pm" and "21:30" all work'],
            ['↓ / ↑', 'Open the list or move through times'],
            ['Enter', 'Choose the highlighted time, or the typed time if none is highlighted'],
            ['Escape', 'Close; press again to clear'],
          ],
          accessibility: [
            'Built on Combobox, so it follows the WAI-ARIA combobox pattern with list autocomplete.',
            'The clock follows the locale (12- or 24-hour) unless `hourCycle` is set.',
            'Unreadable or out-of-range times are announced with `role="alert"` and linked to the input.',
          ],
        }),
      },
    },
  },
  decorators: [
    (Story) => <div style={{ maxInlineSize: '16rem', minBlockSize: '20rem' }}>{Story()}</div>,
  ],
} satisfies Meta<typeof TimePicker>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => (
    <FormField label="Reminder time">
      <TimePicker {...args} />
    </FormField>
  ),
};

export const BusinessHours: Story = {
  render: function BusinessHoursStory(args) {
    const [time, setTime] = useState<string | null>('10:00');
    return (
      <VStack gap="3">
        <FormField label="Appointment" description="Every 15 minutes, 9:00 to 17:00.">
          <TimePicker
            {...args}
            step={15}
            min="09:00"
            max="17:00"
            value={time}
            onValueChange={setTime}
          />
        </FormField>
        <Text size="sm" tone="muted">
          Stored value: {time ?? 'none'}
        </Text>
      </VStack>
    );
  },
};

export const TwelveAndTwentyFourHour: Story = {
  render: () => (
    <HStack gap="4" align="start">
      <FormField label="12-hour">
        <TimePicker hourCycle={12} defaultValue="14:30" />
      </FormField>
      <FormField label="24-hour">
        <TimePicker hourCycle={24} defaultValue="14:30" />
      </FormField>
    </HStack>
  ),
};

export const Invalid: Story = {
  render: () => (
    <FormField label="Start time" error="Choose a start time." required>
      <TimePicker />
    </FormField>
  ),
};

export const Disabled: Story = {
  render: () => (
    <FormField label="Start time" disabled>
      <TimePicker defaultValue="09:00" />
    </FormField>
  ),
};
