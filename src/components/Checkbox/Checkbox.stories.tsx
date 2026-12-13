import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { componentDocs } from '../../docs/componentDocs';
import { Checkbox, CheckboxGroup } from './Checkbox';

const meta = {
  title: 'Inputs/Checkbox',
  component: Checkbox,
  subcomponents: { CheckboxGroup },
  parameters: {
    docs: {
      description: {
        component: componentDocs({
          summary:
            'Lets users turn an option on or off, or pick several options from a list with `CheckboxGroup`. Supports an indeterminate state for "select all".',
          whenToUse: [
            'Independent options, or multiple selection from a short list.',
            'Consent and confirmation ("I agree to the terms").',
          ],
          whenNotToUse: [
            'Settings that take effect immediately: use Switch.',
            'Exactly one choice from a list: use RadioGroup.',
          ],
          keyboard: [
            ['Tab', 'Moves to the next checkbox'],
            ['Space', 'Toggles the focused checkbox'],
          ],
          accessibility: [
            'Built on a native `<input type="checkbox">` so it works with forms, autofill and every assistive technology.',
            'The whole label is the click target (WCAG 2.5.8).',
            'The indeterminate state is exposed as `aria-checked="mixed"` by the browser.',
            'Groups render a `<fieldset>` and `<legend>`; group errors are linked to the fieldset and mark each checkbox invalid.',
            'Checked boxes use system highlight colours in forced-colours mode.',
          ],
        }),
      },
    },
  },
  args: { children: 'Email me about product updates' },
} satisfies Meta<typeof Checkbox>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithDescription: Story = {
  args: { description: 'About one email a month. Unsubscribe any time.' },
};

export const States: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--nx-space-3)' }}>
      <Checkbox>Unchecked</Checkbox>
      <Checkbox defaultChecked>Checked</Checkbox>
      <Checkbox indeterminate>Indeterminate</Checkbox>
      <Checkbox invalid>Invalid</Checkbox>
      <Checkbox disabled>Disabled</Checkbox>
      <Checkbox disabled defaultChecked>
        Disabled checked
      </Checkbox>
    </div>
  ),
};

export const Sizes: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--nx-space-3)' }}>
      <Checkbox size="sm">Small</Checkbox>
      <Checkbox size="md">Medium</Checkbox>
      <Checkbox size="lg">Large</Checkbox>
    </div>
  ),
};

export const Group: Story = {
  render: () => (
    <CheckboxGroup
      label="Amenities"
      description="Select everything you need."
      defaultValue={['wifi']}
      name="amenities"
    >
      <Checkbox value="wifi">Wi-Fi</Checkbox>
      <Checkbox value="parking" description="Free for guests">
        Parking
      </Checkbox>
      <Checkbox value="breakfast">Breakfast</Checkbox>
    </CheckboxGroup>
  ),
};

export const HorizontalGroupWithError: Story = {
  render: () => (
    <CheckboxGroup label="Days" orientation="horizontal" error="Choose at least one day" required>
      {['Mon', 'Tue', 'Wed', 'Thu', 'Fri'].map((day) => (
        <Checkbox key={day} value={day}>
          {day}
        </Checkbox>
      ))}
    </CheckboxGroup>
  ),
};

export const SelectAll: Story = {
  render: function SelectAllStory() {
    const permissions = ['read', 'write', 'delete', 'admin'];
    const [value, setValue] = useState<string[]>(['read']);
    const all = value.length === permissions.length;
    return (
      <CheckboxGroup label="Permissions" value={value} onValueChange={setValue}>
        <Checkbox
          checked={all}
          indeterminate={value.length > 0 && !all}
          onCheckedChange={(checked) => setValue(checked ? permissions : [])}
        >
          All permissions
        </Checkbox>
        <div
          style={{
            display: 'grid',
            gap: 'var(--nx-space-2)',
            paddingInlineStart: 'var(--nx-space-6)',
          }}
        >
          {permissions.map((permission) => (
            <Checkbox key={permission} value={permission}>
              {permission}
            </Checkbox>
          ))}
        </div>
      </CheckboxGroup>
    );
  },
};
