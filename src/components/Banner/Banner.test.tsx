import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { expectNoA11yViolations } from '../../test/axe';
import { Banner } from './Banner';

afterEach(() => {
  window.localStorage.clear();
  vi.restoreAllMocks();
});

describe('Banner', () => {
  it('renders a named region with title, message and action', () => {
    render(
      <Banner title="Trial ends in 3 days." action={<a href="#plans">Choose a plan</a>}>
        Keep your projects by upgrading.
      </Banner>,
    );
    const region = screen.getByRole('region', { name: 'Announcement' });
    expect(region).toHaveTextContent('Trial ends in 3 days. Keep your projects by upgrading.');
    expect(screen.getByRole('link', { name: 'Choose a plan' })).toBeInTheDocument();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('prefixes status tones with a spoken word', () => {
    render(
      <Banner tone="danger" label="Service status" icon={false}>
        Payments are delayed.
      </Banner>,
    );
    const region = screen.getByRole('region', { name: 'Service status' });
    expect(region).toHaveTextContent('Error: Payments are delayed.');
    expect(region.querySelector('svg')).toBeNull();
  });

  it('dismisses and remembers the dismissal', async () => {
    const user = userEvent.setup();
    const onDismiss = vi.fn();
    const { unmount } = render(
      <Banner persistKey="trial" onDismiss={onDismiss}>
        Trial ending
      </Banner>,
    );
    await user.click(screen.getByRole('button', { name: 'Dismiss announcement' }));
    expect(onDismiss).toHaveBeenCalledOnce();
    expect(screen.queryByRole('region')).not.toBeInTheDocument();
    unmount();
    render(<Banner persistKey="trial">Trial ending</Banner>);
    expect(screen.queryByRole('region')).not.toBeInTheDocument();
    render(
      <Banner persistKey="other" dismissible sticky>
        Other news
      </Banner>,
    );
    expect(screen.getByRole('region')).toHaveAttribute('data-sticky', 'true');
  });

  it('still dismisses when storage is unavailable', async () => {
    const user = userEvent.setup();
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    render(
      <Banner persistKey="blocked" dismissible>
        Notice
      </Banner>,
    );
    await user.click(screen.getByRole('button'));
    expect(screen.queryByRole('region')).not.toBeInTheDocument();
  });

  it('has no axe violations', async () => {
    const { container } = render(
      <Banner tone="warning" title="Maintenance tonight." dismissible>
        Expect brief interruptions.
      </Banner>,
    );
    await expectNoA11yViolations(container);
  });
});
