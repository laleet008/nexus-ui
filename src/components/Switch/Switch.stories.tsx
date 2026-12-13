import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { componentDocs } from '../../docs/componentDocs';
import { Switch } from './Switch';

const meta = {
  title: 'Inputs/Switch',
  component: Switch,
  parameters: {
    docs: {
      description: {
        component: componentDocs({
          summary: 'Turns a setting on or off with immediate effect, like a light switch.',
          whenToUse: ['Settings that apply instantly (notifications, dark mode, visibility).'],
          whenNotToUse: [
            'Choices that only apply after pressing Save: use Checkbox.',
            'Choosing between two named options: use RadioGroup or a segmented ButtonGroup.',
          ],
          keyboard: [
            ['Tab', 'Moves focus to the switch'],
            ['Space', 'Toggles on and off'],
          ],
          accessibility: [
            'A native checkbox with `role="switch"`: screen readers announce "on" or "off".',
            'State is shown by thumb position and a check mark, not colour alone (WCAG 1.4.1).',
            'Keep the label constant; do not change it between "On" and "Off".',
            'With reduced motion the thumb moves instantly.',
          ],
        }),
      },
    },
  },
  args: { children: 'Email notifications' },
} satisfies Meta<typeof Switch>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const On: Story = { args: { defaultChecked: true } };

export const WithDescription: Story = {
  args: { description: 'Get an email when someone comments on your work.', defaultChecked: true },
};

export const LabelStart: Story = {
  args: { labelPosition: 'start' },
  decorators: [(Story) => <div style={{ maxInlineSize: '20rem', display: 'grid' }}>{Story()}</div>],
};

export const Small: Story = { args: { size: 'sm' } };

export const Disabled: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--nx-space-3)' }}>
      <Switch disabled>Disabled off</Switch>
      <Switch disabled defaultChecked>
        Disabled on
      </Switch>
    </div>
  ),
};

export const SettingsList: Story = {
  render: function SettingsListStory() {
    const [settings, setSettings] = useState({ marketing: false, security: true, digest: true });
    return (
      <div style={{ display: 'grid', gap: 'var(--nx-space-4)', maxInlineSize: '26rem' }}>
        {(
          [
            ['security', 'Security alerts', 'Sign-ins from new devices'],
            ['digest', 'Weekly digest', 'A summary every Monday'],
            ['marketing', 'Product news', 'Occasional announcements'],
          ] as const
        ).map(([key, label, description]) => (
          <Switch
            key={key}
            labelPosition="start"
            description={description}
            checked={settings[key]}
            onCheckedChange={(checked) =>
              setSettings((previous) => ({ ...previous, [key]: checked }))
            }
          >
            {label}
          </Switch>
        ))}
      </div>
    );
  },
};
