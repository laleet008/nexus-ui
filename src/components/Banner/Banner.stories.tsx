import type { Meta, StoryObj } from '@storybook/react-vite';
import { componentDocs } from '../../docs/componentDocs';
import { Button } from '../Button';
import { VStack } from '../Stack';
import { Text } from '../Typography';
import { Banner } from './Banner';

const meta = {
  title: 'Feedback/Banner',
  component: Banner,
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component: componentDocs({
          summary:
            'A full-width strip above the page for announcements and system status that apply everywhere. It can be dismissed, and remember the dismissal between visits.',
          whenToUse: [
            'Account-wide notices: a trial ending, an overdue invoice, a new feature launch.',
            'System status: an outage or scheduled maintenance.',
          ],
          whenNotToUse: [
            'Messages about one section or form: use Alert.',
            'Short confirmations of an action: use Toast.',
            'More than one at a time: combine messages or prioritise one.',
          ],
          keyboard: [['Tab', 'Reach the action and the dismiss button']],
          accessibility: [
            'A `section` region landmark named by `label` (default “Announcement”), so people can find or skip it.',
            'It is not a live region: render it with the page. For urgent news that appears later, use an Alert with `live`.',
            'Status tones add a hidden word (“Warning:”); links inherit the banner colour and stay underlined.',
            'Keep the text short; it wraps under the action on narrow screens.',
          ],
        }),
      },
    },
  },
  args: {
    title: 'Your trial ends in 3 days.',
    children: 'Upgrade to keep your projects and history.',
  },
} satisfies Meta<typeof Banner>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    action: (
      <a href="#plans" onClick={(event) => event.preventDefault()}>
        Choose a plan
      </a>
    ),
  },
};

export const Tones: Story = {
  render: () => (
    <VStack gap="3" align="stretch">
      <Banner tone="accent">New: dashboards can now be shared publicly.</Banner>
      <Banner tone="neutral">You are viewing the workspace as a guest.</Banner>
      <Banner tone="info">Scheduled maintenance on Sunday, 02:00–03:00 UTC.</Banner>
      <Banner tone="success">All systems operational.</Banner>
      <Banner tone="warning">
        Your invoice is overdue. Pay by 20 December to avoid suspension.
      </Banner>
      <Banner tone="danger">Payments are delayed. We are investigating.</Banner>
    </VStack>
  ),
};

export const Dismissible: Story = {
  args: { dismissible: true, persistKey: 'storybook-demo' },
  render: (args) => (
    <>
      <Banner {...args} />
      <div style={{ padding: '1rem' }}>
        <Text size="sm" tone="muted">
          Dismissal is remembered in localStorage under “storybook-demo”.
        </Text>
        <Button
          size="sm"
          variant="secondary"
          onClick={() => {
            window.localStorage.removeItem('nx-banner-dismissed:storybook-demo');
            window.location.reload();
          }}
        >
          Reset and reload
        </Button>
      </div>
    </>
  ),
};

export const WithButtonAction: Story = {
  args: {
    tone: 'warning',
    title: 'Update available.',
    children: 'Reload to get the latest version.',
    action: (
      <Button size="sm" variant="secondary">
        Reload
      </Button>
    ),
    dismissible: true,
  },
};

export const Sticky: Story = {
  render: () => (
    <div style={{ blockSize: '16rem', overflow: 'auto' }}>
      <Banner sticky tone="info">
        Maintenance tonight from 22:00.
      </Banner>
      <div style={{ padding: '1rem', blockSize: '50rem' }}>
        <Text>Scroll: the banner stays at the top.</Text>
      </div>
    </div>
  ),
};

export const RightToLeft: Story = {
  render: () => (
    <div dir="rtl">
      <Banner label="إعلان" dismissible dismissLabel="إغلاق الإعلان">
        تنتهي فترتك التجريبية خلال 3 أيام.
      </Banner>
    </div>
  ),
};
