import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { expectNoA11yViolations } from '../../test/axe';
import { Pagination } from './Pagination';

const pageButtons = () =>
  screen.getAllByRole('button', { name: /^Page \d+$/ }).map((button) => button.textContent);

describe('Pagination', () => {
  it('renders a named landmark with the current page marked', () => {
    render(<Pagination totalPages={10} defaultPage={5} />);
    const nav = screen.getByRole('navigation', { name: 'Pagination' });
    expect(within(nav).getByRole('list')).toBeInTheDocument();
    expect(pageButtons()).toEqual(['1', '4', '5', '6', '10']);
    expect(screen.getByRole('button', { name: 'Page 5' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('button', { name: 'Page 4' })).not.toHaveAttribute('aria-current');
    expect(nav.querySelectorAll('li[aria-hidden="true"]')).toHaveLength(2);
  });

  it('moves with page, previous and next buttons', async () => {
    const user = userEvent.setup();
    const onPageChange = vi.fn();
    render(<Pagination totalPages={10} onPageChange={onPageChange} />);
    expect(screen.getByRole('button', { name: 'Previous page' })).toBeDisabled();
    await user.click(screen.getByRole('button', { name: 'Next page' }));
    expect(onPageChange).toHaveBeenLastCalledWith(2);
    await user.click(screen.getByRole('button', { name: 'Page 5' }));
    expect(onPageChange).toHaveBeenLastCalledWith(5);
    await user.click(screen.getByRole('button', { name: 'Previous page' }));
    expect(onPageChange).toHaveBeenLastCalledWith(4);
    onPageChange.mockClear();
    await user.click(screen.getByRole('button', { name: 'Page 4' }));
    expect(onPageChange).not.toHaveBeenCalled();
  });

  it('jumps to the ends with first and last buttons', async () => {
    const user = userEvent.setup();
    render(<Pagination totalPages={20} defaultPage={8} showFirstLast />);
    await user.click(screen.getByRole('button', { name: 'Last page' }));
    expect(screen.getByRole('button', { name: 'Page 20' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('button', { name: 'Last page' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Next page' })).toBeDisabled();
    await user.click(screen.getByRole('button', { name: 'First page' }));
    expect(screen.getByRole('button', { name: 'Page 1' })).toHaveAttribute('aria-current', 'page');
  });

  it('moves focus to the current page when the pressed button becomes disabled', async () => {
    const user = userEvent.setup();
    render(<Pagination totalPages={10} defaultPage={2} />);
    await user.click(screen.getByRole('button', { name: 'Previous page' }));
    expect(screen.getByRole('button', { name: 'Page 1' })).toHaveFocus();
    await user.click(screen.getByRole('button', { name: 'Page 10' }));
    expect(screen.getByRole('button', { name: 'Page 10' })).toHaveFocus();
    await user.click(screen.getByRole('button', { name: 'Previous page' }));
    expect(screen.getByRole('button', { name: 'Previous page' })).toHaveFocus();
    await user.click(screen.getByRole('button', { name: 'Next page' }));
    expect(screen.getByRole('button', { name: 'Page 10' })).toHaveFocus();
  });

  it('works controlled and clamps out-of-range pages', async () => {
    const user = userEvent.setup();
    function Controlled() {
      const [page, setPage] = useState(30);
      return (
        <>
          <Pagination totalPages={12} page={page} onPageChange={setPage} />
          <output>{page}</output>
        </>
      );
    }
    render(<Controlled />);
    expect(screen.getByRole('button', { name: 'Page 12' })).toHaveAttribute('aria-current', 'page');
    await user.click(screen.getByRole('button', { name: 'Page 11' }));
    expect(screen.getByRole('status')).toHaveTextContent('11');
  });

  it('renders links when pages have URLs, and lets the app handle the click', async () => {
    const user = userEvent.setup();
    const onPageChange = vi.fn();
    render(
      <Pagination
        totalPages={5}
        defaultPage={1}
        getPageHref={(page) => `?page=${String(page)}`}
        onPageChange={onPageChange}
        onClickCapture={(event) => event.preventDefault()}
      />,
    );
    const previous = screen.getByRole('link', { name: 'Previous page' });
    expect(previous).not.toHaveAttribute('href');
    expect(previous).toHaveAttribute('aria-disabled', 'true');
    await user.click(previous);
    expect(onPageChange).not.toHaveBeenCalled();
    expect(screen.getByRole('link', { name: 'Page 3' })).toHaveAttribute('href', '?page=3');
    expect(screen.getByRole('link', { name: 'Page 1' })).toHaveAttribute('aria-current', 'page');
    await user.click(screen.getByRole('link', { name: 'Next page' }));
    expect(onPageChange).toHaveBeenCalledWith(2);
  });

  it('shows a summary in the compact layout', () => {
    render(<Pagination totalPages={9} defaultPage={3} layout="compact" />);
    expect(screen.queryByRole('button', { name: 'Page 3' })).not.toBeInTheDocument();
    expect(screen.getByText('Page 3 of 9')).toBeInTheDocument();
    expect(screen.getByRole('navigation')).toHaveAttribute('data-layout', 'compact');
  });

  it('disables everything and accepts custom labels', () => {
    render(
      <Pagination
        totalPages={0}
        disabled
        aria-label="Results pages"
        labels={{ next: 'Siguiente', page: (page) => `Página ${String(page)}` }}
      />,
    );
    expect(screen.getByRole('navigation', { name: 'Results pages' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Siguiente' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Página 1' })).toBeDisabled();
  });

  it('has no axe violations', async () => {
    const { container } = render(
      <Pagination
        totalPages={12}
        defaultPage={6}
        showFirstLast
        getPageHref={(page) => `#${String(page)}`}
      />,
    );
    await expectNoA11yViolations(container);
  });
});
