import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef, type ComponentPropsWithRef } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { expectNoA11yViolations } from '../../test/axe';
import { Link } from './Link';

describe('Link', () => {
  it('renders an anchor with the default variant and forwards refs', () => {
    const ref = createRef<HTMLAnchorElement>();
    render(
      <Link href="/docs" ref={ref}>
        Docs
      </Link>,
    );
    const link = screen.getByRole('link', { name: 'Docs' });
    expect(link).toHaveAttribute('href', '/docs');
    expect(link).toHaveAttribute('data-variant', 'default');
    expect(ref.current).toBe(link);
  });

  it('opens external links safely and announces the new tab', () => {
    render(
      <Link href="https://example.com" external>
        Example
      </Link>,
    );
    const link = screen.getByRole('link', { name: 'Example (opens in a new tab)' });
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('allows a localised external label', () => {
    render(
      <Link href="https://example.com" external externalLabel="(nueva pestaña)">
        Ejemplo
      </Link>,
    );
    expect(screen.getByRole('link', { name: 'Ejemplo (nueva pestaña)' })).toBeInTheDocument();
  });

  it('marks the current page', () => {
    render(
      <Link href="/billing" current variant="subtle">
        Billing
      </Link>,
    );
    const link = screen.getByRole('link', { name: 'Billing' });
    expect(link).toHaveAttribute('aria-current', 'page');
    expect(link).toHaveAttribute('data-variant', 'subtle');
  });

  it('renders through a custom component such as a router link', async () => {
    const user = userEvent.setup();
    const navigate = vi.fn();
    function RouterLink({ to, children, ...props }: ComponentPropsWithRef<'a'> & { to: string }) {
      return (
        <a
          href={to}
          {...props}
          onClick={(event) => {
            event.preventDefault();
            navigate(to);
          }}
        >
          {children}
        </a>
      );
    }
    render(
      <Link as={RouterLink} to="/settings" variant="standalone">
        Settings
      </Link>,
    );
    await user.click(screen.getByRole('link', { name: 'Settings' }));
    expect(navigate).toHaveBeenCalledWith('/settings');
  });

  it('has no axe violations', async () => {
    const { container } = render(
      <p>
        Read the <Link href="/guide">guide</Link> or visit{' '}
        <Link href="https://example.com" external>
          example.com
        </Link>
        .
      </p>,
    );
    await expectNoA11yViolations(container);
  });
});
