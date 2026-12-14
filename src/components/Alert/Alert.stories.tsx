import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { componentDocs } from '../../docs/componentDocs';
import { Button } from '../Button';
import { VStack } from '../Stack';
import { Alert } from './Alert';

const meta = {
  title: 'Feedback/Alert',
  component: Alert,
  parameters: {
    docs: {
      description: {
        component: componentDocs({
          summary:
            'A prominent message about the state of a page or section: information, success, warnings and errors, with optional actions and dismissal.',
          whenToUse: [
            'Important information tied to the content it sits beside, such as a form error summary.',
            'A result that should stay visible, such as “Import finished with 3 warnings”.',
          ],
          whenNotToUse: [
            'Brief confirmations that need no action: use Toast.',
            'Site-wide announcements above the page: use Banner.',
            'Errors on one field: use FormField’s error message.',
          ],
          keyboard: [['Tab', 'Reach actions and the dismiss button']],
          accessibility: [
            'Static by default. Set `live="polite"` (`role="status"`) or `live="assertive"` (`role="alert"`) when the alert appears in response to something; live alerts must be rendered into the page, not present on load.',
            'A visually hidden word (“Warning:”, “Error:”) conveys the tone without relying on colour or icon; change it with `toneLabel`.',
            'The icon is decorative; the dismiss button is named by `dismissLabel`.',
          ],
        }),
      },
    },
  },
  args: {
    tone: 'info',
    title: 'New version available',
    children: 'Reload to get the latest features.',
  },
} satisfies Meta<typeof Alert>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Tones: Story = {
  render: () => (
    <VStack gap="3" align="stretch">
      <Alert tone="neutral" title="Draft">
        This page is only visible to you.
      </Alert>
      <Alert tone="info" title="Scheduled maintenance">
        Sunday 02:00–03:00 UTC.
      </Alert>
      <Alert tone="success" title="Import complete">
        1,204 contacts were added.
      </Alert>
      <Alert tone="warning" title="Storage almost full">
        You have used 95% of 10 GB.
      </Alert>
      <Alert tone="danger" title="Payment failed">
        Your card was declined.
      </Alert>
    </VStack>
  ),
};

export const Variants: Story = {
  render: () => (
    <VStack gap="3" align="stretch">
      <Alert tone="warning" variant="subtle" title="Subtle">
        Default, for most messages.
      </Alert>
      <Alert tone="warning" variant="outline" title="Outline">
        On busy or tinted backgrounds.
      </Alert>
      <Alert tone="warning" variant="solid" title="Solid">
        For the most urgent message on a page.
      </Alert>
    </VStack>
  ),
};

export const WithActions: Story = {
  args: {
    tone: 'danger',
    title: 'Sync failed',
    children: 'We could not reach the server. Your changes are saved on this device.',
    actions: (
      <>
        <Button size="sm" variant="secondary">
          Retry now
        </Button>
        <Button size="sm" variant="ghost">
          View details
        </Button>
      </>
    ),
  },
};

export const TitleOnly: Story = {
  args: { tone: 'success', title: 'Changes saved', children: undefined },
};

export const WithoutIcon: Story = {
  args: { icon: false },
};

function DismissibleExample() {
  const [shown, setShown] = useState(true);
  return shown ? (
    <Alert tone="info" title="Tip" onDismiss={() => setShown(false)}>
      Press ⌘K to search commands.
    </Alert>
  ) : (
    <Button variant="secondary" onClick={() => setShown(true)}>
      Show tip again
    </Button>
  );
}

export const Dismissible: Story = {
  render: () => <DismissibleExample />,
};

function LiveExample() {
  const [result, setResult] = useState<'idle' | 'ok' | 'error'>('idle');
  return (
    <VStack gap="3" align="start">
      <Button onClick={() => setResult(Math.random() > 0.5 ? 'ok' : 'error')}>Submit</Button>
      {result === 'ok' && (
        <Alert tone="success" live="polite">
          Your request was sent.
        </Alert>
      )}
      {result === 'error' && (
        <Alert tone="danger" live="assertive" title="Request failed">
          Try again in a moment.
        </Alert>
      )}
    </VStack>
  );
}

export const LiveRegion: Story = {
  render: () => <LiveExample />,
};

export const RightToLeft: Story = {
  render: () => (
    <div dir="rtl">
      <Alert
        tone="warning"
        title="المساحة شبه ممتلئة"
        toneLabel="تحذير"
        onDismiss={() => undefined}
      >
        لقد استخدمت 95٪ من مساحة التخزين.
      </Alert>
    </div>
  ),
};
