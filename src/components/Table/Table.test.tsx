import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { expectNoA11yViolations } from '../../test/axe';
import {
  Table,
  TableBody,
  TableCell,
  TableFoot,
  TableHead,
  TableHeaderCell,
  TableRow,
} from './Table';
import { useTableSort } from './useTableSort';

const invoices = [
  { id: 'INV-3', customer: 'Globex', amount: 1200 },
  { id: 'INV-1', customer: 'Acme', amount: 300 },
  { id: 'INV-2', customer: 'Initech', amount: 950 },
];

function SortableTable() {
  const { rows, getSortProps } = useTableSort(invoices, {
    customer: (row) => row.customer,
    amount: (row) => row.amount,
  });
  return (
    <Table caption="Invoices">
      <TableHead>
        <TableRow>
          <TableHeaderCell>Invoice</TableHeaderCell>
          <TableHeaderCell {...getSortProps('customer')}>Customer</TableHeaderCell>
          <TableHeaderCell numeric {...getSortProps('amount')}>
            Amount
          </TableHeaderCell>
        </TableRow>
      </TableHead>
      <TableBody>
        {rows.map((row) => (
          <TableRow key={row.id}>
            <TableHeaderCell>{row.id}</TableHeaderCell>
            <TableCell>{row.customer}</TableCell>
            <TableCell numeric>{row.amount}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

function firstColumn() {
  return screen.getAllByRole('rowheader').map((cell) => cell.textContent);
}

describe('Table', () => {
  it('renders a captioned table with header scopes and cell alignment', () => {
    render(
      <Table caption="Invoices" variant="striped" density="compact" hoverable>
        <TableHead>
          <TableRow>
            <TableHeaderCell>Invoice</TableHeaderCell>
            <TableHeaderCell numeric>Amount</TableHeaderCell>
          </TableRow>
        </TableHead>
        <TableBody>
          <TableRow selected>
            <TableHeaderCell>INV-1</TableHeaderCell>
            <TableCell numeric>€300</TableCell>
          </TableRow>
        </TableBody>
        <TableFoot>
          <TableRow>
            <TableHeaderCell>Total</TableHeaderCell>
            <TableCell align="center" truncate>
              €300
            </TableCell>
          </TableRow>
        </TableFoot>
      </Table>,
    );
    const table = screen.getByRole('table', { name: 'Invoices' });
    expect(table).toHaveAttribute('data-variant', 'striped');
    expect(table).toHaveAttribute('data-density', 'compact');
    expect(table).toHaveAttribute('data-hoverable');
    expect(screen.getByRole('columnheader', { name: 'Invoice' })).toHaveAttribute('scope', 'col');
    expect(screen.getByRole('columnheader', { name: 'Amount' })).toHaveAttribute(
      'data-align',
      'end',
    );
    expect(screen.getByRole('rowheader', { name: 'INV-1' })).toHaveAttribute('scope', 'row');
    expect(screen.getByRole('rowheader', { name: 'INV-1' }).parentElement).toHaveAttribute(
      'data-selected',
    );
    const totalCell = screen.getAllByText('€300')[1];
    expect(totalCell).toHaveAttribute('data-align', 'center');
    expect(totalCell).toHaveAttribute('data-truncate');
  });

  it('hides the caption visually on request, and sets sticky options', () => {
    render(
      <Table
        caption="Hidden caption"
        captionHidden
        stickyHeader
        stickyFirstColumn
        maxHeight="10rem"
      >
        <TableBody>
          <TableRow>
            <TableCell>A</TableCell>
          </TableRow>
        </TableBody>
      </Table>,
    );
    const table = screen.getByRole('table', { name: 'Hidden caption' });
    expect(table).toHaveAttribute('data-sticky-header');
    expect(table).toHaveAttribute('data-sticky-column');
    expect(table.parentElement?.getAttribute('style')).toContain('--nx-table-max-height: 10rem');
  });

  it('makes the container a focusable region only when it overflows', () => {
    const scrollWidth = vi.spyOn(HTMLElement.prototype, 'scrollWidth', 'get').mockReturnValue(800);
    vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(400);
    const { unmount } = render(
      <Table caption="Wide">
        <TableBody>
          <TableRow>
            <TableCell>A</TableCell>
          </TableRow>
        </TableBody>
      </Table>,
    );
    const region = screen.getByRole('region', { name: 'Wide' });
    expect(region).toHaveAttribute('tabindex', '0');
    unmount();

    scrollWidth.mockReturnValue(400);
    render(
      <Table caption="Narrow" containerProps={{ className: 'extra', 'aria-describedby': 'x' }}>
        <TableBody />
      </Table>,
    );
    expect(screen.queryByRole('region')).not.toBeInTheDocument();
    expect(screen.getByRole('table').parentElement).toHaveClass('extra');
    vi.restoreAllMocks();
  });

  it('sorts through header buttons and reports aria-sort', async () => {
    const user = userEvent.setup();
    render(<SortableTable />);
    const customer = screen.getByRole('columnheader', { name: 'Customer' });
    const amount = screen.getByRole('columnheader', { name: 'Amount' });
    expect(screen.getByRole('columnheader', { name: 'Invoice' })).not.toHaveAttribute('aria-sort');
    expect(customer).toHaveAttribute('aria-sort', 'none');

    await user.click(within(customer).getByRole('button', { name: 'Customer' }));
    expect(customer).toHaveAttribute('aria-sort', 'ascending');
    expect(firstColumn()).toEqual(['INV-1', 'INV-3', 'INV-2']);

    await user.click(within(amount).getByRole('button', { name: 'Amount' }));
    await user.click(within(amount).getByRole('button', { name: 'Amount' }));
    expect(amount).toHaveAttribute('aria-sort', 'descending');
    expect(customer).toHaveAttribute('aria-sort', 'none');
    expect(firstColumn()).toEqual(['INV-3', 'INV-2', 'INV-1']);
  });

  it('shows skeleton rows while loading and an empty state without rows', () => {
    const { rerender } = render(
      <Table caption="People">
        <TableBody columns={3} loading loadingRows={2} loadingLabel="Loading people">
          <TableRow>
            <TableCell>Hidden</TableCell>
          </TableRow>
        </TableBody>
      </Table>,
    );
    const body = screen.getAllByRole('rowgroup')[0];
    expect(body).toHaveAttribute('aria-busy', 'true');
    expect(screen.getAllByRole('row')).toHaveLength(2);
    expect(screen.getAllByRole('cell')).toHaveLength(6);
    expect(screen.getByText('Loading people')).toBeInTheDocument();
    expect(screen.queryByText('Hidden')).not.toBeInTheDocument();

    rerender(
      <Table caption="People">
        <TableBody columns={3} emptyState="No people found">
          {[]}
        </TableBody>
      </Table>,
    );
    expect(screen.getByRole('cell', { name: 'No people found' })).toHaveAttribute('colspan', '3');
  });

  it('has no axe violations', async () => {
    const { container } = render(<SortableTable />);
    await expectNoA11yViolations(container);
  });
});
