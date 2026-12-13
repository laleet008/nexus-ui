import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { componentDocs } from '../../docs/componentDocs';
import { FormField } from '../FormField';
import { NumberInput } from './NumberInput';

const meta = {
  title: 'Inputs/NumberInput',
  component: NumberInput,
  parameters: {
    docs: {
      description: {
        component: componentDocs({
          summary:
            'A numeric field implementing the WAI-ARIA spinbutton pattern with locale-aware formatting, bounds and stepping.',
          whenToUse: ['Quantities, prices, percentages and other numbers with a sensible step.'],
          whenNotToUse: [
            'Identifiers that happen to be digits (postcodes, card numbers, phone numbers): use Input with `inputMode="numeric"`.',
            'Picking from a small range by feel: use Slider.',
          ],
          keyboard: [
            ['↑ / ↓', 'Increase / decrease by `step`'],
            ['Shift + ↑ / ↓', 'Increase / decrease by `largeStep`'],
            ['Page Up / Page Down', 'Increase / decrease by `largeStep`'],
            ['Home / End', 'Jump to `min` / `max` (when set)'],
            ['Enter', 'Commits the typed value'],
          ],
          accessibility: [
            'Uses `role="spinbutton"` with `aria-valuenow`, `aria-valuemin`, `aria-valuemax` and a formatted `aria-valuetext`.',
            'Stepper buttons are skipped by Tab (keyboard users have arrow keys) but remain available to pointer and switch users.',
            'Uses a text input with `inputMode`, avoiding the usability problems of `type="number"` (scroll-to-change, locale issues).',
            'Values are clamped and snapped on blur so users can type freely without being interrupted.',
          ],
        }),
      },
    },
  },
  args: { defaultValue: 2, min: 1, max: 12 },
  render: (args) => (
    <div style={{ maxInlineSize: '14rem' }}>
      <FormField label="Guests" description="Up to 12 people">
        <NumberInput {...args} />
      </FormField>
    </div>
  ),
} satisfies Meta<typeof NumberInput>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Currency: Story = {
  args: {
    defaultValue: 1499.5,
    min: 0,
    step: 0.01,
    largeStep: 100,
    locale: 'en-US',
    formatOptions: { style: 'currency', currency: 'USD' },
  },
};

export const GermanLocale: Story = {
  args: { defaultValue: 12500.75, step: 0.25, locale: 'de-DE', min: undefined, max: undefined },
};

export const Percent: Story = {
  args: { defaultValue: 0.2, min: 0, max: 1, step: 0.05, formatOptions: { style: 'percent' } },
};

export const Controlled: Story = {
  render: function ControlledStory() {
    const [value, setValue] = useState<number | null>(30);
    return (
      <div style={{ display: 'grid', gap: 'var(--nx-space-2)', maxInlineSize: '14rem' }}>
        <FormField label="Duration (minutes)">
          <NumberInput value={value} onValueChange={setValue} min={15} max={240} step={15} />
        </FormField>
        <span>Value: {value ?? 'empty'}</span>
      </div>
    );
  },
};

export const Invalid: Story = {
  render: () => (
    <div style={{ maxInlineSize: '14rem' }}>
      <FormField label="Seats" error="Only 4 seats remain">
        <NumberInput defaultValue={6} min={1} />
      </FormField>
    </div>
  ),
};

export const Disabled: Story = { args: { disabled: true } };

export const WithoutStepper: Story = { args: { hideStepper: true } };
