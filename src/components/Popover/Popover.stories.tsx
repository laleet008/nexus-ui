import type { Meta, StoryObj } from '@storybook/react-vite';
import { componentDocs } from '../../docs/componentDocs';
import { InfoIcon } from '../../icons';
import { Button } from '../Button';
import { FormField } from '../FormField';
import { Input } from '../Input';
import { HStack, VStack } from '../Stack';
import { Text } from '../Typography';
import { Popover, PopoverClose, PopoverContent, PopoverTrigger } from './Popover';

const meta = {
  title: 'Overlays/Popover',
  component: Popover,
  subcomponents: { PopoverTrigger, PopoverContent, PopoverClose },
  parameters: {
    docs: {
      description: {
        component: componentDocs({
          summary:
            'Floating content anchored to a button: extra detail, a small form or quick settings. The page stays usable behind it.',
          whenToUse: [
            'Contextual help or detail that is too long for a Tooltip or contains links and buttons.',
            'A small form tied to one control, such as setting a reminder.',
          ],
          whenNotToUse: [
            'A short text label for an icon button: use Tooltip.',
            'A list of actions: use Menu.',
            'Anything that must be finished before continuing: use Modal.',
          ],
          keyboard: [
            ['Enter / Space (trigger)', 'Open or close, moving focus into the popover'],
            ['Tab', 'Move through the popover and beyond (not trapped unless `modal`)'],
            ['Escape', 'Close and return focus to the trigger'],
          ],
          accessibility: [
            'The content is a non-modal `role="dialog"` named by its title (or `aria-label`); the trigger has `aria-haspopup`, `aria-expanded` and `aria-controls`.',
            'Focus moves into the popover on open and back to the trigger on close, unless the person has moved focus elsewhere.',
            'Pressing outside closes it without stealing focus from what was pressed.',
          ],
        }),
      },
    },
  },
  args: { children: null },
} satisfies Meta<typeof Popover>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <Popover>
      <PopoverTrigger startIcon={<InfoIcon />}>What’s this?</PopoverTrigger>
      <PopoverContent title="Billing contact" showClose>
        <Text size="sm">
          Invoices and payment reminders go to this person. They don’t need access to the workspace.
        </Text>
      </PopoverContent>
    </Popover>
  ),
};

export const SmallForm: Story = {
  render: () => (
    <Popover placement="bottom-start" modal>
      <PopoverTrigger variant="primary">Set reminder</PopoverTrigger>
      <PopoverContent title="Remind me">
        <VStack gap="3">
          <FormField label="When">
            <Input type="datetime-local" />
          </FormField>
          <HStack gap="2" justify="end">
            <PopoverClose variant="ghost">Cancel</PopoverClose>
            <PopoverClose variant="primary">Save</PopoverClose>
          </HStack>
        </VStack>
      </PopoverContent>
    </Popover>
  ),
};

export const Placements: Story = {
  render: () => (
    <HStack gap="3" wrap style={{ paddingBlock: 'var(--nx-space-16)' }}>
      {(['top', 'right', 'bottom', 'left'] as const).map((placement) => (
        <Popover key={placement} placement={placement}>
          <PopoverTrigger>{placement}</PopoverTrigger>
          <PopoverContent aria-label={`${placement} popover`}>
            <Text size="sm">Placed on the {placement}.</Text>
          </PopoverContent>
        </Popover>
      ))}
    </HStack>
  ),
};

export const WithoutArrow: Story = {
  render: () => (
    <Popover>
      <PopoverTrigger>Details</PopoverTrigger>
      <PopoverContent aria-label="Details" arrow={false}>
        <Button size="sm">Action inside</Button>
      </PopoverContent>
    </Popover>
  ),
};
