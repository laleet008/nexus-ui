import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { AnchorHTMLAttributes } from 'react';
import { describe, expect, it } from 'vitest';
import { expectNoA11yViolations } from '../../test/axe';
import { BreadcrumbItem, Breadcrumbs } from './Breadcrumbs';

const levels = ['Home', 'Projects', 'Website', 'Design', 'Components'];

function Trail(props: Partial<Parameters<typeof Breadcrumbs>[0]>) {
  return (
    <Breadcrumbs {...props}>
      {levels.map((level, index) =>
        index === levels.length - 1 ? (
          <BreadcrumbItem key={level} current>
            {level}
          </BreadcrumbItem>
        ) : (
          <BreadcrumbItem key={level} href={`/${level.toLowerCase()}`}>
            {level}
          </BreadcrumbItem>
        ),
      )}
    </Breadcrumbs>
  );
}

describe('Breadcrumbs', () => {
  it('renders an ordered list of links in a named navigation landmark', () => {
    render(<Trail />);
    const nav = screen.getByRole('navigation', { name: 'Breadcrumb' });
    const items = within(nav).getAllByRole('listitem');
    expect(items).toHaveLength(5);
    expect(within(nav).getAllByRole('link')).toHaveLength(4);
    expect(screen.getByRole('link', { name: 'Projects' })).toHaveAttribute('href', '/projects');
    const current = screen.getByText('Components').parentElement;
    expect(current?.tagName).toBe('SPAN');
    expect(current).toHaveAttribute('aria-current', 'page');
    // Separators are decorative: four of them, none announced.
    expect(nav.querySelectorAll('li > [aria-hidden="true"]')).toHaveLength(4);
    expect(items[0]).toHaveTextContent(/^Home$/);
  });

  it('collapses the middle and reveals it, moving focus to the first revealed link', async () => {
    const user = userEvent.setup();
    render(<Trail maxItems={3} />);
    expect(screen.getAllByRole('link').map((link) => link.textContent)).toEqual(['Home', 'Design']);
    const expand = screen.getByRole('button', { name: 'Show 2 more levels' });
    await user.click(expand);
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
    expect(screen.getAllByRole('listitem')).toHaveLength(5);
    expect(screen.getByRole('link', { name: 'Projects' })).toHaveFocus();
  });

  it('respects custom collapse counts and labels', async () => {
    const user = userEvent.setup();
    render(
      <Trail
        maxItems={2}
        itemsBeforeCollapse={0}
        itemsAfterCollapse={1}
        expandLabel={(count) => `${String(count)} hidden`}
      />,
    );
    expect(screen.getAllByRole('listitem')).toHaveLength(2);
    const first = screen.getAllByRole('listitem')[0];
    expect(first?.querySelector('[aria-hidden="true"] svg')).toBeNull();
    await user.click(screen.getByRole('button', { name: '4 hidden' }));
    expect(screen.getByRole('link', { name: 'Home' })).toHaveFocus();
  });

  it('uses the singular for one hidden level and does not collapse needlessly', () => {
    const { rerender } = render(<Trail maxItems={4} itemsAfterCollapse={3} />);
    expect(screen.getByRole('button', { name: 'Show 1 more level' })).toBeInTheDocument();
    rerender(<Trail maxItems={5} />);
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
    rerender(<Trail maxItems={1} itemsBeforeCollapse={3} itemsAfterCollapse={2} />);
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('accepts a custom separator, icons, router links and a label', () => {
    function RouterLink({
      to,
      children,
      ...props
    }: AnchorHTMLAttributes<HTMLAnchorElement> & { to: string }) {
      return (
        <a {...props} href={`#${to}`} data-router="">
          {children}
        </a>
      );
    }
    render(
      <Breadcrumbs separator="/" aria-label="You are here" size="sm">
        <BreadcrumbItem as={RouterLink} to="/" icon={<svg />}>
          Home
        </BreadcrumbItem>
        <BreadcrumbItem>Archive</BreadcrumbItem>
      </Breadcrumbs>,
    );
    expect(screen.getByRole('navigation', { name: 'You are here' })).toHaveAttribute(
      'data-size',
      'sm',
    );
    expect(screen.getByRole('link', { name: 'Home' })).toHaveAttribute('href', '#/');
    expect(screen.getAllByRole('listitem')[1]).toHaveTextContent('/Archive');
  });

  it('has no axe violations', async () => {
    const { container } = render(<Trail maxItems={3} />);
    await expectNoA11yViolations(container);
  });
});
