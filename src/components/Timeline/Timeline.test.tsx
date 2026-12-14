import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { expectNoA11yViolations } from '../../test/axe';
import { Timeline, TimelineItem } from './Timeline';

describe('Timeline', () => {
  it('renders an ordered list of events with times', () => {
    render(
      <Timeline aria-label="Order history" align="alternate" density="compact" reversed>
        <TimelineItem title="Delivered" time="Today, 09:12" dateTime="2026-12-14T09:12">
          Left at the front door.
        </TimelineItem>
        <TimelineItem title="Shipped" time="Yesterday" />
      </Timeline>,
    );
    const list = screen.getByRole('list', { name: 'Order history' });
    expect(list.tagName).toBe('OL');
    expect(list).toHaveAttribute('reversed');
    expect(list).toHaveAttribute('data-align', 'alternate');
    expect(list).toHaveAttribute('data-density', 'compact');
    expect(screen.getAllByRole('listitem')).toHaveLength(2);
    expect(screen.getByText('Today, 09:12')).toHaveAttribute('datetime', '2026-12-14T09:12');
    expect(screen.getByText('Left at the front door.')).toBeInTheDocument();
  });

  it('announces status tones and pending events, but not neutral ones', () => {
    render(
      <Timeline aria-label="Deploys">
        <TimelineItem title="Build failed" tone="danger" />
        <TimelineItem title="Deploying" tone="accent" pending pendingLabel="Running" />
        <TimelineItem title="Commit pushed" />
      </Timeline>,
    );
    const [failed, deploying, pushed] = screen.getAllByRole('listitem');
    expect(failed).toHaveTextContent('Error: Build failed');
    expect(failed).toHaveAttribute('data-tone', 'danger');
    expect(deploying).toHaveTextContent('Running: Deploying');
    expect(deploying).toHaveAttribute('data-pending');
    expect(pushed).toHaveTextContent(/^Commit pushed$/);
  });

  it('hides marker icons from assistive technology', () => {
    render(
      <Timeline aria-label="Activity">
        <TimelineItem title="Comment" icon={<svg data-testid="icon" />} />
      </Timeline>,
    );
    expect(screen.getByRole('listitem')).toHaveAttribute('data-icon');
    expect(screen.getByTestId('icon').parentElement).toHaveAttribute('aria-hidden', 'true');
  });

  it('has no axe violations', async () => {
    const { container } = render(
      <Timeline aria-label="History">
        <TimelineItem title="Created" time="Monday" tone="success" />
        <TimelineItem title="Reviewing" pending />
      </Timeline>,
    );
    await expectNoA11yViolations(container);
  });
});
