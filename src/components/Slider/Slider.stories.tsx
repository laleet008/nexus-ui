import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { componentDocs } from '../../docs/componentDocs';
import { FormField } from '../FormField';
import { Slider } from './Slider';

const meta = {
  title: 'Inputs/Slider',
  component: Slider,
  parameters: {
    docs: {
      description: {
        component: componentDocs({
          summary:
            'Selects a number, or a range with two or more thumbs, by dragging or with the keyboard. Supports marks, value bubbles, vertical orientation and RTL.',
          whenToUse: [
            'Adjusting a value where the approximate position matters more than the exact number (volume, budget range).',
            'Filtering by a numeric range (price, distance).',
          ],
          whenNotToUse: [
            'Precise values: offer NumberInput instead or alongside.',
            'Small sets of discrete options: use RadioGroup or a segmented ButtonGroup.',
          ],
          keyboard: [
            ['← / ↓', 'Decrease by one step (← increases in RTL)'],
            ['→ / ↑', 'Increase by one step (→ decreases in RTL)'],
            ['Page Down / Page Up', 'Decrease / increase by a large step'],
            ['Home / End', 'Jump to the minimum / maximum allowed for that thumb'],
          ],
          accessibility: [
            'Each thumb has `role="slider"` with `aria-valuenow`, `aria-valuemin`, `aria-valuemax` and a human-readable `aria-valuetext` from `formatValue`.',
            'Range thumbs need distinct names (`thumbLabels`), and their min/max reflect the neighbouring thumb so users know the limits.',
            'Dragging is not required: every value is reachable with the keyboard, and clicking the track jumps to a value (WCAG 2.5.7 Dragging Movements).',
            'The thumb is 20px with a larger hit area across the track height.',
          ],
        }),
      },
    },
  },
  args: { label: 'Volume', defaultValue: 40 },
  decorators: [
    (Story) => (
      <div style={{ maxInlineSize: '26rem', paddingBlock: 'var(--nx-space-6)' }}>{Story()}</div>
    ),
  ],
} satisfies Meta<typeof Slider>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithValueBubble: Story = {
  args: { showValue: true, formatValue: (value: number) => `${String(value)}%` },
};

export const Range: Story = {
  render: function RangeStory() {
    const [value, setValue] = useState([120, 380]);
    const format = (amount: number) => `$${String(amount)}`;
    return (
      <FormField
        label="Price per night"
        description={`${format(value[0] ?? 0)} – ${format(value[1] ?? 0)}`}
      >
        <Slider
          value={value}
          onValueChange={setValue}
          min={0}
          max={500}
          step={10}
          minStepsBetweenThumbs={2}
          thumbLabels={['Minimum price', 'Maximum price']}
          formatValue={format}
          showValue
        />
      </FormField>
    );
  },
};

export const WithMarks: Story = {
  args: {
    label: 'Text size',
    defaultValue: 2,
    min: 1,
    max: 5,
    marks: [
      { value: 1, label: 'XS' },
      { value: 2, label: 'S' },
      { value: 3, label: 'M' },
      { value: 4, label: 'L' },
      { value: 5, label: 'XL' },
    ],
  },
};

export const Vertical: Story = {
  args: { orientation: 'vertical', label: 'Equaliser 60 Hz', defaultValue: 70 },
};

export const Small: Story = { args: { size: 'sm' } };

export const Disabled: Story = { args: { disabled: true } };
