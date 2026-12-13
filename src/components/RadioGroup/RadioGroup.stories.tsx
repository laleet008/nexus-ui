import type { Meta, StoryObj } from '@storybook/react-vite';
import { componentDocs } from '../../docs/componentDocs';
import { Radio, RadioGroup } from './RadioGroup';

const meta = {
  title: 'Inputs/RadioGroup',
  component: RadioGroup,
  subcomponents: { Radio },
  parameters: {
    docs: {
      description: {
        component: componentDocs({
          summary:
            'Lets users pick exactly one option. Built on native radio inputs inside a fieldset, with a `cards` variant for richer choices such as plans or delivery options.',
          whenToUse: [
            'Two to about seven mutually exclusive options that should all be visible.',
            'Plan, shipping or payment choices with descriptions and prices (`variant="cards"`).',
          ],
          whenNotToUse: [
            'Long lists: use Select or Combobox.',
            'An on/off setting: use Switch or Checkbox.',
          ],
          keyboard: [
            ['Tab', 'Moves into the group, to the selected option (or the first)'],
            ['↑ / ← and ↓ / →', 'Selects the previous / next option'],
            ['Space', 'Selects the focused option if none is selected'],
          ],
          accessibility: [
            'Uses native radios, so arrow-key behaviour and form submission come from the browser.',
            'The group is a `<fieldset>` with a `<legend>`; description and error are linked to it.',
            'Each radio is named by its label only; the description is linked with `aria-describedby`.',
            'Cards are fully clickable and show focus on the whole card; selection is shown by border, fill and the radio dot, not colour alone.',
          ],
        }),
      },
    },
  },
  args: { label: 'Delivery speed', defaultValue: 'standard', children: null },
  render: (args) => (
    <RadioGroup {...args}>
      <Radio value="standard" description="3–5 business days">
        Standard
      </Radio>
      <Radio value="express" description="1–2 business days">
        Express
      </Radio>
      <Radio value="overnight" description="Not available for this address" disabled>
        Overnight
      </Radio>
    </RadioGroup>
  ),
} satisfies Meta<typeof RadioGroup>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Horizontal: Story = { args: { orientation: 'horizontal' } };

export const Cards: Story = {
  args: {
    label: 'Choose a plan',
    defaultValue: 'pro',
    variant: 'cards',
    orientation: 'horizontal',
  },
  render: (args) => (
    <RadioGroup {...args}>
      <Radio value="starter" description="1 project, community support" aside="Free">
        Starter
      </Radio>
      <Radio value="pro" description="Unlimited projects, email support" aside="$12/mo">
        Pro
      </Radio>
      <Radio value="team" description="SSO, audit log, priority support" aside="$49/mo">
        Team
      </Radio>
    </RadioGroup>
  ),
};

export const WithError: Story = {
  args: { defaultValue: null, required: true, error: 'Select a delivery speed' },
};

export const Disabled: Story = { args: { disabled: true } };

export const Small: Story = { args: { size: 'sm' } };
