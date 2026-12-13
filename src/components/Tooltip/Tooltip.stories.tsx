import type { Meta, StoryObj } from '@storybook/react-vite';
import { componentDocs } from '../../docs/componentDocs';
import { CopyIcon, EditIcon, TrashIcon } from '../../icons';
import { Button } from '../Button';
import { IconButton } from '../IconButton';
import { HStack } from '../Stack';
import { Tooltip } from './Tooltip';

const meta = {
  title: 'Overlays/Tooltip',
  component: Tooltip,
  parameters: {
    docs: {
      description: {
        component: componentDocs({
          summary:
            'A short hint shown when a control is hovered or focused with the keyboard. It adds detail; it never holds essential information or interactive content.',
          whenToUse: [
            'Naming icon-only buttons visually (their accessible name still comes from `label`).',
            'A brief hint about what a control does or why it is disabled.',
          ],
          whenNotToUse: [
            'Links, buttons or long text: use Popover.',
            'Information people need to complete a task: show it on the page.',
            'Touch-first interfaces: tooltips do not appear on touch.',
          ],
          keyboard: [
            ['Tab (focus the trigger)', 'Show immediately'],
            ['Escape', 'Hide without moving focus (an enclosing dialog stays open)'],
          ],
          accessibility: [
            'Meets WCAG 1.4.13: the tooltip can be hovered without disappearing, stays until hover or focus leaves, and Escape dismisses it.',
            'By default the text is linked as a description (`aria-describedby`) only while shown; with `type="label"` it names the trigger.',
            'The trigger must be focusable. Wrap disabled buttons in a focusable element or explain the reason on the page instead.',
          ],
        }),
      },
    },
  },
  args: { content: 'Copy link', children: <Button>Hover or focus me</Button> },
  decorators: [(Story) => <div style={{ paddingBlock: 'var(--nx-space-12)' }}>{Story()}</div>],
} satisfies Meta<typeof Tooltip>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const IconToolbar: Story = {
  render: () => (
    <HStack gap="1">
      <Tooltip content="Edit">
        <IconButton label="Edit" icon={<EditIcon />} />
      </Tooltip>
      <Tooltip content="Duplicate">
        <IconButton label="Duplicate" icon={<CopyIcon />} />
      </Tooltip>
      <Tooltip content="Delete permanently">
        <IconButton label="Delete" icon={<TrashIcon />} />
      </Tooltip>
    </HStack>
  ),
};

export const Placements: Story = {
  render: () => (
    <HStack gap="3">
      {(['top', 'right', 'bottom', 'left'] as const).map((placement) => (
        <Tooltip key={placement} content={`On the ${placement}`} placement={placement}>
          <Button>{placement}</Button>
        </Tooltip>
      ))}
    </HStack>
  ),
};

export const LongerHint: Story = {
  args: {
    content: 'Only workspace owners can change billing. Ask an owner to update the plan.',
    children: <Button variant="outline">Why can’t I change this?</Button>,
  },
};

export const NoDelay: Story = { args: { delay: 0, content: 'Shows straight away' } };
