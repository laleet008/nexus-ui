import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { componentDocs } from '../../docs/componentDocs';
import { ChartIcon, EditIcon, CopyIcon, TrashIcon, MenuIcon } from '../../icons';
import { Button } from '../Button';
import { IconButton } from '../IconButton';
import { ButtonGroup } from './ButtonGroup';
import { ToggleButton } from './ToggleButton';

const meta = {
  title: 'Inputs/ButtonGroup',
  component: ButtonGroup,
  subcomponents: { ToggleButton },
  parameters: {
    docs: {
      description: {
        component: componentDocs({
          summary:
            'Groups related buttons. It can join them into a segmented control, act as a keyboard toolbar, or manage toggle selection with `ToggleButton` children.',
          whenToUse: [
            'Related actions that belong together (Edit / Duplicate / Delete).',
            'Segmented controls such as view switchers (`selectionMode="single"`).',
            'Formatting toolbars (`toolbar` + `selectionMode="multiple"`).',
          ],
          whenNotToUse: [
            'Choosing one option in a form: RadioGroup submits a value and has stronger semantics.',
            'Switching content panels: use Tabs.',
          ],
          keyboard: [
            ['Tab', 'Moves into the group (toolbar: one stop for the whole toolbar)'],
            ['← / →', 'Toolbar: previous / next button (mirrored in RTL)'],
            ['↑ / ↓', 'Vertical toolbar: previous / next button'],
            ['Home / End', 'Toolbar: first / last button'],
            ['Enter / Space', 'Activates or toggles the focused button'],
          ],
          accessibility: [
            'Renders `role="group"` or `role="toolbar"` with an accessible name from `label`.',
            'Toggle buttons expose `aria-pressed`; pressed state is also shown with colour and border, and with system highlight colours in forced-colours mode.',
            'In toolbars only one button is tabbable (roving tabindex), so users skip the group with a single Tab.',
          ],
        }),
      },
    },
  },
  args: { label: 'Record actions' },
} satisfies Meta<typeof ButtonGroup>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => (
    <ButtonGroup {...args}>
      <Button>Edit</Button>
      <Button>Duplicate</Button>
      <Button variant="danger">Delete</Button>
    </ButtonGroup>
  ),
};

export const Attached: Story = {
  args: { attached: true },
  render: Default.render,
};

export const Vertical: Story = {
  args: { attached: true, orientation: 'vertical' },
  render: Default.render,
};

export const SegmentedControl: Story = {
  render: () => (
    <ButtonGroup
      label="Chart range"
      attached
      selectionMode="single"
      defaultValue={['30d']}
      size="sm"
    >
      <ToggleButton value="7d">7 days</ToggleButton>
      <ToggleButton value="30d">30 days</ToggleButton>
      <ToggleButton value="90d">90 days</ToggleButton>
      <ToggleButton value="1y">1 year</ToggleButton>
    </ButtonGroup>
  ),
};

export const Toolbar: Story = {
  render: function ToolbarStory() {
    const [value, setValue] = useState<string[]>(['bold']);
    return (
      <div style={{ display: 'grid', gap: 'var(--nx-space-3)' }}>
        <ButtonGroup
          label="Text formatting"
          toolbar
          attached
          selectionMode="multiple"
          value={value}
          onValueChange={setValue}
        >
          <ToggleButton value="bold">Bold</ToggleButton>
          <ToggleButton value="italic">Italic</ToggleButton>
          <ToggleButton value="underline">Underline</ToggleButton>
        </ButtonGroup>
        <span>Active: {value.length > 0 ? value.join(', ') : 'none'}</span>
      </div>
    );
  },
};

export const IconToolbar: Story = {
  render: () => (
    <ButtonGroup label="Row actions" toolbar variant="secondary">
      <IconButton label="Edit" icon={<EditIcon />} />
      <IconButton label="Copy" icon={<CopyIcon />} />
      <IconButton label="Stats" icon={<ChartIcon />} />
      <IconButton label="Delete" icon={<TrashIcon />} />
    </ButtonGroup>
  ),
};

export const StandaloneToggle: Story = {
  render: () => (
    <ToggleButton startIcon={<MenuIcon />} defaultPressed>
      Compact view
    </ToggleButton>
  ),
};

export const Disabled: Story = { args: { disabled: true, attached: true }, render: Default.render };
