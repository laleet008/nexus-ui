import type { Meta, StoryObj } from '@storybook/react-vite';
import { componentDocs } from '../../docs/componentDocs';
import { Button } from '../Button';
import { HStack, VStack } from '../Stack';
import { Text } from '../Typography';
import { ToastProvider, useToast, type ToastPlacement } from './Toast';

const meta = {
  title: 'Feedback/Toast',
  component: ToastProvider,
  parameters: {
    docs: {
      description: {
        component: componentDocs({
          summary:
            'Brief, non-blocking messages about the result of an action, such as “Message sent”. Wrap the app in `ToastProvider` and call `useToast()` anywhere.',
          whenToUse: [
            'Confirming an action that happened away from where the person is looking.',
            'Offering a short-lived Undo after a destructive action.',
            'Tracking a background task with `toast.promise`.',
          ],
          whenNotToUse: [
            'Errors the person must fix before continuing: show them in the page (Alert, field errors).',
            'Information needed later: toasts disappear.',
            'Questions or choices: use AlertDialog.',
          ],
          keyboard: [
            ['F8', 'Move focus to the newest toast (change with `hotkey`)'],
            ['Tab', 'Move to the toast’s action and close buttons'],
            ['Escape', 'Dismiss the focused toast; focus moves to the next one, then back'],
          ],
          accessibility: [
            'Messages are read out through live regions that are always present: errors assertively, everything else politely.',
            'Timers pause while the pointer is over the toasts, while focus is inside them and while the page is hidden (WCAG 2.2.1 Timing Adjustable).',
            'Toasts with an action, or that are loading, stay until dismissed so the action cannot be missed.',
            'The toasts sit in a region landmark named “Notifications (F8)”, which names its shortcut.',
            'Do not put the only copy of important information in a toast.',
          ],
        }),
      },
    },
  },
  args: { children: null },
} satisfies Meta<typeof ToastProvider>;

export default meta;
type Story = StoryObj<typeof meta>;

function Demo() {
  const toast = useToast();
  return (
    <VStack gap="3" align="start">
      <HStack gap="2" wrap>
        <Button variant="secondary" onClick={() => toast.show({ title: 'Link copied' })}>
          Neutral
        </Button>
        <Button
          variant="secondary"
          onClick={() =>
            toast.success('Profile updated', {
              description: 'Your changes are visible to your team.',
            })
          }
        >
          Success
        </Button>
        <Button
          variant="secondary"
          onClick={() =>
            toast.show({
              title: 'Storage almost full',
              tone: 'warning',
              description: '9.4 of 10 GB used.',
            })
          }
        >
          Warning
        </Button>
        <Button variant="secondary" onClick={() => toast.error('Could not send invite')}>
          Error
        </Button>
        <Button
          variant="secondary"
          onClick={() =>
            toast.show({
              title: 'Conversation archived',
              action: { label: 'Undo', onClick: () => toast.show({ title: 'Restored' }) },
            })
          }
        >
          With Undo
        </Button>
        <Button
          variant="secondary"
          onClick={() => {
            void toast
              .promise(
                new Promise<number>((resolve, reject) => {
                  window.setTimeout(() => {
                    if (Math.random() > 0.3) resolve(24);
                    else reject(new Error('Network error'));
                  }, 1500);
                }),
                {
                  loading: 'Importing contacts…',
                  success: (count) => `Imported ${String(count)} contacts`,
                  error: 'Import failed',
                },
              )
              .catch(() => undefined);
          }}
        >
          Promise
        </Button>
        <Button variant="ghost" onClick={() => toast.dismiss()}>
          Dismiss all
        </Button>
      </HStack>
      <Text size="sm" tone="muted">
        Press F8 to move focus to the toasts.
      </Text>
    </VStack>
  );
}

export const Default: Story = {
  render: () => (
    <ToastProvider>
      <Demo />
    </ToastProvider>
  ),
};

const placements: ToastPlacement[] = [
  'top-start',
  'top-center',
  'top-end',
  'bottom-start',
  'bottom-center',
  'bottom-end',
];

function PlacementButtons({ placement }: { placement: ToastPlacement }) {
  const toast = useToast();
  return (
    <Button
      size="sm"
      variant="secondary"
      onClick={() => toast.show({ title: `Shown at ${placement}` })}
    >
      {placement}
    </Button>
  );
}

export const Placements: Story = {
  render: () => (
    <HStack gap="2" wrap>
      {placements.map((placement) => (
        <ToastProvider key={placement} placement={placement} label={`Notifications ${placement}`}>
          <PlacementButtons placement={placement} />
        </ToastProvider>
      ))}
    </HStack>
  ),
};

function ReplaceDemo() {
  const toast = useToast();
  return (
    <Button
      onClick={() => {
        toast.show({ id: 'sync', title: 'Syncing…', loading: true });
        window.setTimeout(
          () => toast.show({ id: 'sync', title: 'All changes synced', tone: 'success' }),
          1200,
        );
      }}
    >
      Sync now
    </Button>
  );
}

export const ReplaceById: Story = {
  render: () => (
    <ToastProvider>
      <ReplaceDemo />
    </ToastProvider>
  ),
};

export const LongerDurationAndLimit: Story = {
  render: () => (
    <ToastProvider duration={10_000} max={5}>
      <Demo />
    </ToastProvider>
  ),
};
