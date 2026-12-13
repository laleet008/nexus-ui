import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { AnchorHTMLAttributes } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { expectNoA11yViolations } from '../../test/axe';
import { Sidebar, SidebarGroup, SidebarItem, SidebarSection, type SidebarProps } from './Sidebar';

function Example(props: Partial<SidebarProps>) {
  return (
    <Sidebar
      aria-label="Workspace"
      header={<span>Acme</span>}
      footer={<span>Ana Lima</span>}
      {...props}
    >
      <SidebarSection title="Main">
        <SidebarItem href="/home" icon={<svg />} current>
          Home
        </SidebarItem>
        <SidebarItem href="/inbox" icon={<svg />} badge={4}>
          Inbox
        </SidebarItem>
        <SidebarGroup label="Projects" icon={<svg />}>
          <SidebarItem href="/projects/web">Website</SidebarItem>
          <SidebarItem href="/projects/app">Mobile app</SidebarItem>
        </SidebarGroup>
      </SidebarSection>
      <SidebarSection>
        <SidebarItem href="/settings">Settings</SidebarItem>
      </SidebarSection>
    </Sidebar>
  );
}

describe('Sidebar', () => {
  it('renders a named navigation landmark with labelled sections', () => {
    render(<Example />);
    const nav = screen.getByRole('navigation', { name: 'Workspace' });
    const lists = within(nav).getAllByRole('list');
    expect(lists[0]).toHaveAccessibleName('Main');
    expect(screen.getByRole('link', { name: 'Home' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('link', { name: 'Inbox 4' })).toBeInTheDocument();
    expect(screen.getByText('Acme')).toBeInTheDocument();
    expect(screen.getByText('Ana Lima')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /sidebar/ })).not.toBeInTheDocument();
  });

  it('opens and closes groups as disclosures', async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    render(
      <Sidebar>
        <SidebarSection>
          <SidebarGroup label="Reports" onOpenChange={onOpenChange} current>
            <SidebarItem href="/reports/sales">Sales</SidebarItem>
          </SidebarGroup>
        </SidebarSection>
      </Sidebar>,
    );
    const group = screen.getByRole('button', { name: 'Reports' });
    expect(group).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByRole('link', { name: 'Sales' })).not.toBeInTheDocument();
    await user.click(group);
    expect(onOpenChange).toHaveBeenLastCalledWith(true);
    expect(group).toHaveAttribute(
      'aria-controls',
      screen.getByRole('link', { name: 'Sales' }).closest('ul')?.id,
    );
    await user.click(group);
    expect(screen.queryByRole('link', { name: 'Sales' })).not.toBeInTheDocument();
  });

  it('collapses to a rail that keeps names and shows them as tooltips', async () => {
    const user = userEvent.setup();
    const onCollapsedChange = vi.fn();
    render(<Example collapsible onCollapsedChange={onCollapsedChange} />);
    const nav = screen.getByRole('navigation');
    await user.click(screen.getByRole('button', { name: 'Collapse sidebar' }));
    expect(onCollapsedChange).toHaveBeenLastCalledWith(true);
    expect(nav).toHaveAttribute('data-collapsed', 'true');
    const home = screen.getByRole('link', { name: 'Home' });
    await user.hover(home);
    expect(await screen.findByRole('tooltip', { name: 'Home' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Expand sidebar' })).toBeInTheDocument();
  });

  it('expands the rail and opens a group when its button is pressed', async () => {
    const user = userEvent.setup();
    render(
      <Example
        defaultCollapsed
        collapsible
        labels={{ expand: 'Show labels', collapse: 'Hide labels' }}
      />,
    );
    const group = screen.getByRole('button', { name: 'Projects' });
    expect(group).toHaveAttribute('aria-expanded', 'false');
    await user.click(group);
    expect(screen.getByRole('navigation')).not.toHaveAttribute('data-collapsed');
    // The same button stays mounted, so focus is not lost.
    expect(screen.getByRole('button', { name: 'Projects' })).toBe(group);
    expect(group).toHaveFocus();
    expect(screen.getByRole('link', { name: 'Website' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Hide labels' }));
    expect(screen.queryByRole('link', { name: 'Website' })).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Show labels' }));
    expect(screen.getByRole('link', { name: 'Website' })).toBeInTheDocument();
  });

  it('accepts router links', () => {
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
      <Sidebar collapsed>
        <SidebarSection title="Docs">
          <SidebarItem as={RouterLink} to="/start">
            Getting started
          </SidebarItem>
        </SidebarSection>
      </Sidebar>,
    );
    expect(screen.getByRole('link', { name: 'Getting started' })).toHaveAttribute(
      'href',
      '#/start',
    );
    expect(screen.getByRole('navigation', { name: 'Sidebar' })).toHaveAttribute(
      'data-collapsed',
      'true',
    );
  });

  it('requires a Sidebar', () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    expect(() => render(<SidebarItem href="#">Lost</SidebarItem>)).toThrow(
      'Sidebar parts must be rendered inside <Sidebar>.',
    );
  });

  it('has no axe violations, expanded or collapsed', async () => {
    const { container, rerender } = render(<Example collapsible />);
    await expectNoA11yViolations(container);
    rerender(<Example collapsible collapsed />);
    await expectNoA11yViolations(container);
  });
});
