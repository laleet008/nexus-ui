import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { AnchorHTMLAttributes } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { expectNoA11yViolations } from '../../test/axe';
import { Button } from '../Button';
import { List, ListItem } from './List';

function RouterLink({ children, ...props }: AnchorHTMLAttributes<HTMLAnchorElement>) {
  return (
    <a {...props} data-router="">
      {children}
    </a>
  );
}

describe('List', () => {
  it('renders an unordered list with variant and density', () => {
    render(
      <List aria-label="Files" variant="bordered" density="compact">
        <ListItem start={<span data-testid="icon" />} description="2 MB" end="Today">
          report.pdf
        </ListItem>
        <ListItem>notes.txt</ListItem>
      </List>,
    );
    const list = screen.getByRole('list', { name: 'Files' });
    expect(list.tagName).toBe('UL');
    expect(list).toHaveAttribute('data-variant', 'bordered');
    expect(list).toHaveAttribute('data-density', 'compact');
    expect(screen.getAllByRole('listitem')).toHaveLength(2);
    expect(screen.getByText('2 MB')).toBeInTheDocument();
    expect(screen.getByText('Today')).toBeInTheDocument();
    expect(screen.getByTestId('icon')).toBeInTheDocument();
  });

  it('renders an ordered list and marks its items', () => {
    render(
      <List ordered aria-label="Ranking">
        <ListItem>First</ListItem>
      </List>,
    );
    expect(screen.getByRole('list', { name: 'Ranking' }).tagName).toBe('OL');
    expect(screen.getByRole('listitem')).toHaveAttribute('data-ordered');
  });

  it('shows the empty state when there are no items', () => {
    render(<List aria-label="Results" emptyState="No results" />);
    expect(screen.queryByRole('list')).not.toBeInTheDocument();
    expect(screen.getByText('No results')).toBeInTheDocument();
  });

  it('renders link items with current page and router links', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn((event: { preventDefault: () => void }) => {
      event.preventDefault();
    });
    render(
      <List aria-label="Inbox">
        <ListItem href="/1" current linkAs={RouterLink} onClick={onClick}>
          Welcome
        </ListItem>
        <ListItem href="/2" disabled onClick={onClick}>
          Archived
        </ListItem>
      </List>,
    );
    const link = screen.getByRole('link', { name: 'Welcome' });
    expect(link).toHaveAttribute('href', '/1');
    expect(link).toHaveAttribute('aria-current', 'page');
    expect(link).toHaveAttribute('data-router');
    await user.click(link);
    expect(onClick).toHaveBeenCalledTimes(1);

    const disabled = screen.getByRole('link', { name: 'Archived' });
    expect(disabled).not.toHaveAttribute('href');
    expect(disabled).toHaveAttribute('aria-disabled', 'true');
    await user.click(disabled);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('renders button items that keep trailing actions separate', async () => {
    const user = userEvent.setup();
    const onOpen = vi.fn();
    const onDelete = vi.fn();
    render(
      <List aria-label="Drafts">
        <ListItem
          onClick={onOpen}
          current
          end={
            <Button size="sm" onClick={onDelete}>
              Delete
            </Button>
          }
        >
          Draft one
        </ListItem>
        <ListItem onClick={onOpen} disabled>
          Draft two
        </ListItem>
      </List>,
    );
    const open = screen.getByRole('button', { name: 'Draft one' });
    expect(open).toHaveAttribute('aria-current', 'true');
    await user.click(open);
    await user.click(screen.getByRole('button', { name: 'Delete' }));
    expect(onOpen).toHaveBeenCalledTimes(1);
    expect(onDelete).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('button', { name: 'Draft two' })).toBeDisabled();
    expect(open.closest('li')).toHaveAttribute('data-interactive');
  });

  it('has no axe violations', async () => {
    const { container } = render(
      <List aria-label="People" variant="divided">
        <ListItem href="/ada" description="Engineer">
          Ada
        </ListItem>
        <ListItem onClick={vi.fn()}>Grace</ListItem>
        <ListItem>Alan</ListItem>
      </List>,
    );
    await expectNoA11yViolations(container);
  });
});
