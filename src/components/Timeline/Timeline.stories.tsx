import type { Meta, StoryObj } from '@storybook/react-vite';
import { componentDocs } from '../../docs/componentDocs';
import { CheckIcon, EditIcon, MailIcon, UserIcon } from '../../icons';
import { Avatar } from '../Avatar';
import { Timeline, TimelineItem } from './Timeline';

const meta = {
  title: 'Data display/Timeline',
  component: Timeline,
  subcomponents: { TimelineItem },
  parameters: {
    docs: {
      description: {
        component: componentDocs({
          summary:
            'A list of events in time order joined by a line. Each event has a title, an optional `time` (with a machine-readable `dateTime`) and details.',
          whenToUse: ['Activity feeds, order tracking, audit logs and release histories.'],
          whenNotToUse: [
            'Steps someone is working through now: use Stepper.',
            'Large, filterable logs: use Table or DataGrid.',
          ],
          accessibility: [
            'Rendered as an ordered list, so screen readers count the events. Set `reversed` for newest-first feeds.',
            'Times use the `time` element with `dateTime`, so the exact moment is available to tools.',
            'Status tones and pending events are announced in words (“Error:”, “In progress:”), not only shown by colour or a hollow marker.',
            'Marker icons are decorative; the title carries the meaning.',
          ],
        }),
      },
    },
  },
} satisfies Meta<typeof Timeline>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <Timeline aria-label="Order history" reversed style={{ maxInlineSize: '30rem' }}>
      <TimelineItem
        title="Out for delivery"
        time="Today, 08:05"
        dateTime="2026-12-14T08:05"
        pending
      >
        Your courier is 4 stops away.
      </TimelineItem>
      <TimelineItem
        title="Arrived at local depot"
        time="Yesterday"
        dateTime="2026-12-13"
        tone="success"
      />
      <TimelineItem title="Shipped" time="11 Dec" dateTime="2026-12-11" tone="success">
        Tracking number NX-48213-PT
      </TimelineItem>
      <TimelineItem title="Order placed" time="10 Dec" dateTime="2026-12-10" />
    </Timeline>
  ),
};

export const WithIcons: Story = {
  render: () => (
    <Timeline aria-label="Activity" style={{ maxInlineSize: '30rem' }}>
      <TimelineItem title="Ada invited Grace" time="09:12" icon={<MailIcon />} tone="info" />
      <TimelineItem title="Grace joined the workspace" time="09:40" icon={<UserIcon />} />
      <TimelineItem title="Grace edited “Q3 plan”" time="10:02" icon={<EditIcon />}>
        Changed the launch date to 3 March.
      </TimelineItem>
      <TimelineItem title="Plan approved" time="11:30" icon={<CheckIcon />} tone="success" />
    </Timeline>
  ),
};

export const WithAvatars: Story = {
  render: () => (
    <Timeline aria-label="Comments" density="compact" style={{ maxInlineSize: '30rem' }}>
      {['Ada Lovelace', 'Alan Turing', 'Grace Hopper'].map((name, index) => (
        <TimelineItem
          key={name}
          icon={<Avatar name={name} size="sm" decorative />}
          title={name}
          time={`${String(index + 1)}h ago`}
        >
          Looks good to me. One question about the retry logic.
        </TimelineItem>
      ))}
    </Timeline>
  ),
};

export const Tones: Story = {
  render: () => (
    <Timeline aria-label="Pipeline" density="compact">
      <TimelineItem title="Checkout" tone="success" />
      <TimelineItem title="Lint" tone="success" />
      <TimelineItem title="Tests" tone="warning">
        2 flaky tests retried.
      </TimelineItem>
      <TimelineItem title="Build" tone="danger">
        Out of memory.
      </TimelineItem>
      <TimelineItem title="Deploy" tone="accent" pending />
    </Timeline>
  ),
};

export const Alternate: Story = {
  render: () => (
    <Timeline aria-label="Company history" align="alternate">
      <TimelineItem title="Founded" time="2019">
        Three people and a borrowed office.
      </TimelineItem>
      <TimelineItem title="First customer" time="2020" tone="success" />
      <TimelineItem title="Series A" time="2022" tone="accent">
        Raised to grow the design systems team.
      </TimelineItem>
      <TimelineItem title="1,000 teams" time="2025" tone="success" />
    </Timeline>
  ),
};
