import type { Meta, StoryObj } from '@storybook/react-vite';
import { componentDocs } from '../../docs/componentDocs';
import { Button } from '../Button';
import { AlertDialog } from './AlertDialog';

const confirmNow = (): void | Promise<void> => undefined;

const meta = {
  title: 'Overlays/AlertDialog',
  component: AlertDialog,
  parameters: {
    docs: {
      description: {
        component: componentDocs({
          summary:
            'An interruption that asks the person to confirm or cancel, usually before something destructive or irreversible.',
          whenToUse: [
            'Deleting, discarding unsaved work, revoking access, or anything that cannot be undone.',
          ],
          whenNotToUse: [
            'Actions that can be undone: do it and offer “Undo” in a Toast instead.',
            'Information that needs no decision: use Banner or Toast.',
          ],
          keyboard: [
            ['Tab / Shift + Tab', 'Move between Cancel and the action (focus stays inside)'],
            ['Enter / Space', 'Activate the focused button'],
            ['Escape', 'Cancel'],
          ],
          accessibility: [
            'Uses `role="alertdialog"`, named by the title and described by the description, so screen readers read both on open.',
            'Focus starts on Cancel, the least destructive choice; pressing the backdrop does not close it.',
            'While an async confirm runs, the dialog has `aria-busy`, Cancel is disabled and the action shows a spinner; failures are announced with `role="alert"`.',
            'Name the action specifically ("Delete files"), never just "OK".',
          ],
        }),
      },
    },
  },
  args: {
    trigger: <Button variant="danger">Delete project</Button>,
    title: 'Delete “Website redesign”?',
    description:
      'The project, its 48 tasks and all comments will be deleted for everyone. This can’t be undone.',
    confirmLabel: 'Delete project',
    onConfirm: confirmNow,
  },
} satisfies Meta<typeof AlertDialog>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Destructive: Story = {};

export const AsyncConfirm: Story = {
  args: {
    onConfirm: () => new Promise<void>((resolve) => window.setTimeout(resolve, 1500)),
  },
};

export const FailingConfirm: Story = {
  args: {
    onConfirm: () =>
      new Promise<void>((_, reject) =>
        window.setTimeout(
          () => reject(new Error('You don’t have permission to delete this project.')),
          800,
        ),
      ),
  },
};

export const NonDestructive: Story = {
  args: {
    tone: 'primary',
    trigger: <Button>Leave page</Button>,
    title: 'Leave without saving?',
    description: 'Your changes to this page haven’t been saved.',
    confirmLabel: 'Leave page',
    cancelLabel: 'Stay',
  },
};
