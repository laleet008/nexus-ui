import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { componentDocs } from '../../docs/componentDocs';
import { FormField } from '../FormField';
import { VStack } from '../Stack';
import { Text } from '../Typography';
import { ColorPicker, type ColorSwatch } from './ColorPicker';
import { contrastRatio, parseColor } from './colorUtils';

const brandSwatches: ColorSwatch[] = [
  { value: '#4f46e5', label: 'Indigo' },
  { value: '#0ea5e9', label: 'Sky' },
  { value: '#10b981', label: 'Emerald' },
  { value: '#f59e0b', label: 'Amber' },
  { value: '#ef4444', label: 'Red' },
  { value: '#ec4899', label: 'Pink' },
  { value: '#64748b', label: 'Slate' },
  { value: '#111827', label: 'Near black' },
];

const meta = {
  title: 'Selection and dates/ColorPicker',
  component: ColorPicker,
  parameters: {
    docs: {
      description: {
        component: componentDocs({
          summary:
            'Choose a colour with a saturation and brightness area, hue and opacity sliders, a hex field and preset swatches. Opens from a button or sits inline.',
          whenToUse: ['Theming, labels and charts where people pick their own colours.'],
          whenNotToUse: [
            'A few fixed choices: show just the swatches as a RadioGroup so the choice is quicker.',
          ],
          keyboard: [
            ['← / → (area)', 'Less / more saturation (Shift: 10 steps; mirrored in RTL)'],
            ['↑ / ↓ (area)', 'More / less brightness (Shift or Page Up/Down: 10 steps)'],
            ['Home / End (area)', 'No / full saturation'],
            ['Arrows (sliders)', 'Change hue or opacity (Shift: 10 steps)'],
            ['Home / End (sliders)', 'Minimum / maximum'],
            ['Arrows (swatches)', 'Move between preset colours; Enter or Space chooses'],
            ['Escape', 'Close the panel and return to the button'],
          ],
          accessibility: [
            'The area is a slider (`aria-roledescription="2D slider"`) whose value text names the colour and both values, e.g. "dark blue, saturation 80%, brightness 40%".',
            'Every value can be typed as hex or rgb(), so dragging is never required (WCAG 2.5.7).',
            'The trigger is named with the field label, hex value and a spoken colour name.',
            'Swatches are a radio group with one tab stop; each has a name, not just a colour.',
            'The area and sliders keep their colours in forced-colors mode, with system-coloured outlines around the thumbs.',
          ],
        }),
      },
    },
  },
  decorators: [(Story) => <div style={{ minBlockSize: '26rem' }}>{Story()}</div>],
} satisfies Meta<typeof ColorPicker>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => (
    <FormField label="Brand colour">
      <ColorPicker {...args} swatches={brandSwatches} />
    </FormField>
  ),
};

export const Inline: Story = {
  args: {
    inline: true,
    'aria-label': 'Highlight colour',
    swatches: brandSwatches,
    defaultValue: '#0ea5e9',
  },
};

export const WithOpacity: Story = {
  args: {
    inline: true,
    withAlpha: true,
    'aria-label': 'Overlay colour',
    defaultValue: '#11182799',
  },
};

export const ContrastCheck: Story = {
  render: function ContrastStory() {
    const [colour, setColour] = useState('#4f46e5');
    const parsed = parseColor(colour);
    const ratio = parsed ? contrastRatio(parsed, { r: 255, g: 255, b: 255, a: 1 }) : 1;
    return (
      <VStack gap="3" align="start">
        <FormField label="Button colour" description="White text needs at least 4.5:1 contrast.">
          <ColorPicker value={colour} onValueChange={setColour} swatches={brandSwatches} />
        </FormField>
        <Text size="sm" tone={ratio >= 4.5 ? 'success' : 'danger'}>
          Contrast with white text: {ratio.toFixed(2)}:1{' '}
          {ratio >= 4.5 ? '(passes AA)' : '(fails AA)'}
        </Text>
      </VStack>
    );
  },
};

export const Disabled: Story = { args: { 'aria-label': 'Locked colour', disabled: true } };
