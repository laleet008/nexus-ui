import type { Meta, StoryObj } from '@storybook/react-vite';
import { useRef, useState } from 'react';
import { componentDocs } from '../../docs/componentDocs';
import { Button } from '../Button';
import { FormField } from '../FormField';
import { Input } from '../Input';
import { VStack } from '../Stack';
import { Textarea } from '../Textarea';
import { Text } from '../Typography';
import { Modal } from './Modal';

const meta = {
  title: 'Overlays/Modal',
  component: Modal,
  parameters: {
    docs: {
      description: {
        component: componentDocs({
          summary:
            'A dialog that sits above the page and blocks it until closed. Use it for short, focused tasks that need the person’s full attention.',
          whenToUse: [
            'Short forms that belong to the current page (rename, invite, quick edit).',
            'Showing details without losing the person’s place.',
          ],
          whenNotToUse: [
            'Confirming a destructive action: use AlertDialog.',
            'Long or multi-step tasks: use a page, or a Drawer for side tasks.',
            'Non-blocking information: use Popover, Toast or Banner.',
          ],
          keyboard: [
            ['Tab / Shift + Tab', 'Move between focusable elements; focus wraps inside the dialog'],
            ['Escape', 'Close and return focus to the trigger'],
          ],
          accessibility: [
            'Follows the WAI-ARIA modal dialog pattern: `role="dialog"`, `aria-modal="true"`, named by the title and described by the description.',
            'Focus moves into the dialog (to `initialFocusRef` or the first focusable element) and returns to the trigger, or `finalFocusRef`, on close.',
            'Page scrolling is locked while open, with scrollbar compensation to avoid layout shift.',
            'Nested dialogs close one at a time from the top.',
          ],
        }),
      },
    },
  },
  args: { title: 'Invite people', trigger: <Button>Invite people</Button> },
} satisfies Meta<typeof Modal>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    description: 'They’ll get an email with a link to join this workspace.',
    footer: <Button variant="primary">Send invites</Button>,
    children: (
      <VStack gap="4">
        <FormField label="Email addresses" description="Separate addresses with commas.">
          <Textarea rows={3} />
        </FormField>
      </VStack>
    ),
  },
};

export const InitialFocus: Story = {
  render: function InitialFocusStory() {
    const [open, setOpen] = useState(false);
    const [name, setName] = useState('Quarterly report');
    const inputRef = useRef<HTMLInputElement>(null);
    return (
      <VStack gap="3" align="start">
        <Text>Document: {name}</Text>
        <Modal
          title="Rename document"
          open={open}
          onOpenChange={setOpen}
          trigger={<Button>Rename</Button>}
          initialFocusRef={inputRef}
          size="sm"
          footer={
            <>
              <Button onClick={() => setOpen(false)}>Cancel</Button>
              <Button variant="primary" onClick={() => setOpen(false)}>
                Save
              </Button>
            </>
          }
        >
          <FormField label="Name">
            <Input ref={inputRef} value={name} onChange={(event) => setName(event.target.value)} />
          </FormField>
        </Modal>
      </VStack>
    );
  },
};

export const Sizes: Story = {
  render: () => (
    <VStack gap="2" align="start">
      {(['sm', 'md', 'lg', 'xl', 'full'] as const).map((size) => (
        <Modal key={size} title={`Size ${size}`} size={size} trigger={<Button>Open {size}</Button>}>
          <Text>This dialog uses the {size} size.</Text>
        </Modal>
      ))}
    </VStack>
  ),
};

export const LongContent: Story = {
  args: {
    title: 'Terms of service',
    trigger: <Button>Read terms</Button>,
    footer: <Button variant="primary">Accept</Button>,
    children: (
      <VStack gap="3">
        {Array.from({ length: 12 }, (_, index) => (
          <Text key={index}>
            Section {index + 1}. The service is provided as is. You keep ownership of your content
            and grant us permission to store and display it to the people you share it with.
          </Text>
        ))}
      </VStack>
    ),
  },
};

export const RequireAction: Story = {
  render: function RequireActionStory() {
    const [open, setOpen] = useState(false);
    return (
      <Modal
        title="Session expired"
        description="Sign in again to keep working."
        open={open}
        onOpenChange={setOpen}
        closeOnBackdrop={false}
        closeOnEscape={false}
        hideCloseButton
        trigger={<Button>Simulate expiry</Button>}
        footer={
          <Button variant="primary" onClick={() => setOpen(false)}>
            Sign in
          </Button>
        }
      />
    );
  },
};
