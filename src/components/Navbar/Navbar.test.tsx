import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { AnchorHTMLAttributes, MouseEvent } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { expectNoA11yViolations } from '../../test/axe';
import { Navbar, NavbarDropdown, NavbarLink, type NavbarProps } from './Navbar';

function mockNarrowScreen(matches: boolean) {
  vi.spyOn(window, 'matchMedia').mockImplementation(
    (query: string) =>
      ({
        matches,
        media: query,
        onchange: null,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(() => false),
      }) as unknown as MediaQueryList,
  );
}

function Example(props: Partial<NavbarProps>) {
  return (
    <>
      <Navbar
        brand={<a href="/">Nexus</a>}
        actions={<button type="button">Sign in</button>}
        {...props}
      >
        <NavbarLink href="/dashboard" current>
          Dashboard
        </NavbarLink>
        <NavbarLink href="/projects">Projects</NavbarLink>
        <NavbarDropdown label="Resources">
          <NavbarLink href="/docs">Docs</NavbarLink>
          <NavbarLink href="/blog">Blog</NavbarLink>
        </NavbarDropdown>
      </Navbar>
      <button type="button">Page content</button>
    </>
  );
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe('Navbar', () => {
  it('renders a banner with a named navigation landmark and the current link', () => {
    render(<Example />);
    expect(screen.getByRole('banner')).toBeInTheDocument();
    const nav = screen.getByRole('navigation', { name: 'Main' });
    expect(nav).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Dashboard' })).toHaveAttribute('aria-current', 'page');
    expect(screen.queryByRole('button', { name: 'Menu' })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Sign in' })).toBeInTheDocument();
  });

  it('opens a dropdown of links as a disclosure', async () => {
    const user = userEvent.setup();
    render(<Example />);
    const resources = screen.getByRole('button', { name: 'Resources' });
    expect(resources).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByRole('link', { name: 'Docs' })).not.toBeInTheDocument();
    await user.click(resources);
    expect(resources).toHaveAttribute('aria-expanded', 'true');
    expect(resources).toHaveAttribute(
      'aria-controls',
      screen.getByRole('link', { name: 'Docs' }).closest('ul')?.id,
    );
    await user.keyboard('{Escape}');
    expect(resources).toHaveAttribute('aria-expanded', 'false');
    expect(resources).toHaveFocus();
  });

  it('moves into the dropdown with the down arrow and closes when focus leaves', async () => {
    const user = userEvent.setup();
    render(<Example />);
    screen.getByRole('button', { name: 'Resources' }).focus();
    await user.keyboard('{ArrowDown}');
    expect(screen.getByRole('link', { name: 'Docs' })).toHaveFocus();
    await user.tab();
    expect(screen.getByRole('link', { name: 'Blog' })).toHaveFocus();
    await user.tab();
    expect(screen.getByRole('button', { name: 'Sign in' })).toHaveFocus();
    expect(screen.queryByRole('link', { name: 'Blog' })).not.toBeInTheDocument();
    await user.keyboard('{ArrowDown}');
    expect(screen.queryByRole('link', { name: 'Blog' })).not.toBeInTheDocument();
  });

  it('closes a dropdown on an outside press', async () => {
    const user = userEvent.setup();
    render(<Example />);
    await user.click(screen.getByRole('button', { name: 'Resources' }));
    await user.click(screen.getByRole('button', { name: 'Page content' }));
    expect(screen.getByRole('button', { name: 'Resources' })).toHaveAttribute(
      'aria-expanded',
      'false',
    );
  });

  it('collapses links behind a menu button on narrow screens', async () => {
    mockNarrowScreen(true);
    const user = userEvent.setup();
    const onMenuOpenChange = vi.fn();
    render(<Example menuLabel="Navigation" onMenuOpenChange={onMenuOpenChange} />);
    const toggle = screen.getByRole('button', { name: 'Navigation' });
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByRole('link', { name: 'Dashboard' })).not.toBeInTheDocument();
    await user.click(toggle);
    expect(onMenuOpenChange).toHaveBeenLastCalledWith(true);
    expect(toggle).toHaveAttribute(
      'aria-controls',
      screen.getByRole('link', { name: 'Dashboard' }).closest('ul')?.id,
    );
    await user.keyboard('{Escape}');
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(toggle).toHaveFocus();
    await user.click(toggle);
    await user.click(screen.getByRole('button', { name: 'Page content' }));
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await user.click(toggle);
    await user.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
  });

  it('keeps dropdowns open while tabbing in the panel and closes the panel on navigation', async () => {
    mockNarrowScreen(true);
    const user = userEvent.setup();
    render(<Example />);
    await user.click(screen.getByRole('button', { name: 'Menu' }));
    await user.click(screen.getByRole('button', { name: 'Resources' }));
    screen.getByRole('link', { name: 'Blog' }).focus();
    await user.tab();
    expect(screen.getByRole('link', { name: 'Blog' })).toBeInTheDocument();
    await user.click(screen.getByRole('link', { name: 'Docs' }));
    expect(screen.getByRole('button', { name: 'Menu' })).toHaveAttribute('aria-expanded', 'false');
  });

  it('supports a controlled menu and router links', async () => {
    mockNarrowScreen(true);
    const user = userEvent.setup();
    const onMenuOpenChange = vi.fn();
    const onClick = vi.fn((event: MouseEvent) => {
      event.preventDefault();
    });
    function RouterLink({
      to,
      children,
      ...props
    }: AnchorHTMLAttributes<HTMLAnchorElement> & { to: string }) {
      return (
        <a {...props} href={`#${to}`}>
          {children}
        </a>
      );
    }
    render(
      <Navbar
        menuOpen
        onMenuOpenChange={onMenuOpenChange}
        sticky
        variant="transparent"
        navLabel="Site"
      >
        <NavbarLink as={RouterLink} to="/home" icon={<svg />} onClick={onClick}>
          Home
        </NavbarLink>
      </Navbar>,
    );
    expect(screen.getByRole('navigation', { name: 'Site' })).toBeInTheDocument();
    await user.click(screen.getByRole('link', { name: 'Home' }));
    expect(onClick).toHaveBeenCalledOnce();
    expect(onMenuOpenChange).toHaveBeenCalledWith(false);
    // Still open: the parent controls it.
    expect(screen.getByRole('link', { name: 'Home' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Menu' }));
    expect(onMenuOpenChange).toHaveBeenLastCalledWith(false);
  });

  it('has no axe violations', async () => {
    const user = userEvent.setup();
    const { container } = render(<Example />);
    await user.click(screen.getByRole('button', { name: 'Resources' }));
    await expectNoA11yViolations(container);
  });
});
