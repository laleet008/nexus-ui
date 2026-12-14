import { act, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { expectNoA11yViolations } from '../../test/axe';
import { DataGrid, type DataGridProps } from './DataGrid';
import type { DataGridColumn } from './dataGridUtils';

interface Person {
  id: string;
  name: string;
  team: string;
  salary: number;
}

const teams = ['Design', 'Platform', 'Research'];
const people: Person[] = Array.from({ length: 100 }, (_, index) => ({
  id: `p${String(index + 1)}`,
  name: `Person ${String(index + 1).padStart(3, '0')}`,
  team: teams[index % 3] ?? 'Design',
  salary: 30_000 + ((index * 7919) % 50_000),
}));

const columns: DataGridColumn<Person>[] = [
  { key: 'name', header: 'Name', value: (row) => row.name, rowHeader: true },
  {
    key: 'team',
    header: 'Team',
    value: (row) => row.team,
    filterOptions: teams.map((team) => ({ value: team, label: team })),
  },
  {
    key: 'salary',
    header: 'Salary',
    value: (row) => row.salary,
    numeric: true,
    render: (row) => `€${String(row.salary)}`,
    minWidth: 80,
  },
  { key: 'notes', header: 'Notes', value: () => '', sortable: false, resizable: false },
];

function Grid(props: Partial<DataGridProps<Person>>) {
  return (
    <DataGrid
      aria-label="People"
      columns={columns}
      rows={people}
      getRowId={(row) => row.id}
      height={240}
      rowHeight={40}
      overscan={1}
      {...props}
    />
  );
}

const grid = () => screen.getByRole('grid', { name: 'People' });
const cell = (row: number, col: number) => {
  const element = grid().querySelector<HTMLElement>(`[data-cell="${String(row)}:${String(col)}"]`);
  if (!element) throw new Error(`cell ${String(row)}:${String(col)} not rendered`);
  return element;
};
const rowNames = () => screen.queryAllByRole('rowheader').map((header) => header.textContent);

describe('DataGrid', () => {
  it('exposes grid semantics and renders only rows near the viewport', () => {
    render(<Grid />);
    expect(grid()).toHaveAttribute('aria-rowcount', '101');
    expect(grid()).toHaveAttribute('aria-colcount', '4');
    expect(screen.getAllByRole('columnheader')).toHaveLength(4);
    // 200px body / 40px rows = 5 visible, plus 1 overscan row below.
    expect(rowNames()).toEqual([
      'Person 001',
      'Person 002',
      'Person 003',
      'Person 004',
      'Person 005',
      'Person 006',
    ]);
    const first = screen.getAllByRole('row')[1];
    expect(first).toHaveAttribute('aria-rowindex', '2');
    expect(first).not.toHaveAttribute('aria-selected');
    expect(screen.getByText('€30000')).toHaveAttribute('class');
    expect(cell(1, 2)).toHaveAttribute('data-numeric');
    expect(cell(1, 2)).toHaveAttribute('data-align', 'end');
    expect(screen.getByRole('status')).toHaveTextContent('100 rows');
  });

  it('renders other rows after scrolling', () => {
    render(<Grid />);
    act(() => {
      grid().scrollTop = 2000;
      fireEvent.scroll(grid());
    });
    expect(rowNames()[0]).toBe('Person 050');
    expect(rowNames()).toContain('Person 055');
    expect(rowNames()).not.toContain('Person 002');
  });

  it('is one tab stop with arrow, Home/End and Page key navigation', async () => {
    const user = userEvent.setup();
    render(<Grid toolbar={false} />);
    await user.tab();
    expect(cell(0, 0)).toHaveFocus();
    expect(cell(0, 1)).toHaveAttribute('tabindex', '-1');
    await user.keyboard('{ArrowDown}{ArrowRight}');
    expect(cell(1, 1)).toHaveFocus();
    await user.keyboard('{End}');
    expect(cell(1, 3)).toHaveFocus();
    await user.keyboard('{Home}{ArrowLeft}{ArrowUp}{ArrowUp}');
    expect(cell(0, 0)).toHaveFocus();
    await user.keyboard('{PageDown}');
    expect(cell(4, 0)).toHaveFocus();
    await user.keyboard('{PageUp}');
    expect(cell(0, 0)).toHaveFocus();

    await user.keyboard('{Control>}{End}{/Control}');
    expect(cell(100, 3)).toHaveFocus();
    expect(grid().scrollTop).toBe(3800);
    expect(rowNames()).toContain('Person 100');
    await user.keyboard('{ArrowDown}{ArrowRight}');
    expect(cell(100, 3)).toHaveFocus();
    await user.keyboard('{Control>}{Home}{/Control}');
    expect(cell(0, 0)).toHaveFocus();
    await user.keyboard('{Control>}{End}{/Control}{ArrowUp}');
    expect(cell(99, 3)).toHaveFocus();
    await user.keyboard('{x}');
    expect(cell(99, 3)).toHaveFocus();
  });

  it('keeps the active row rendered when scrolled away, so Tab returns to it', async () => {
    const user = userEvent.setup();
    render(
      <>
        <Grid />
        <button type="button">After</button>
      </>,
    );
    await user.click(cell(2, 1));
    expect(cell(2, 1)).toHaveFocus();
    act(() => {
      grid().scrollTop = 3000;
      fireEvent.scroll(grid());
    });
    expect(rowNames()).toContain('Person 002');
    await user.tab();
    expect(screen.getByRole('button', { name: 'After' })).toHaveFocus();
    await user.tab({ shift: true });
    expect(cell(2, 1)).toHaveFocus();
  });

  it('sorts by clicking or pressing Enter on headers', async () => {
    const user = userEvent.setup();
    const onSortChange = vi.fn();
    render(<Grid onSortChange={onSortChange} />);
    const salary = screen.getByRole('columnheader', { name: 'Salary' });
    expect(salary).toHaveAttribute('aria-sort', 'none');
    expect(screen.getByRole('columnheader', { name: 'Notes' })).not.toHaveAttribute('aria-sort');
    await user.click(salary);
    expect(salary).toHaveAttribute('aria-sort', 'ascending');
    expect(onSortChange).toHaveBeenLastCalledWith({ key: 'salary', direction: 'ascending' });
    expect(
      within(screen.getAllByRole('row')[1] as HTMLElement).getByText('€30000'),
    ).toBeInTheDocument();
    await user.keyboard('{Enter}');
    expect(salary).toHaveAttribute('aria-sort', 'descending');
    const top = Math.max(...people.map((person) => person.salary));
    expect(
      within(screen.getAllByRole('row')[1] as HTMLElement).getByText(`€${String(top)}`),
    ).toBeInTheDocument();
    await user.keyboard('{ArrowRight} ');
    expect(screen.getByRole('columnheader', { name: 'Notes' })).not.toHaveAttribute('aria-sort');
    expect(onSortChange).toHaveBeenCalledTimes(2);
  });

  it('supports controlled sort', () => {
    render(<Grid sort={{ key: 'name', direction: 'descending' }} />);
    expect(rowNames()[0]).toBe('Person 100');
  });

  it('searches rows and filters a column from the toolbar', async () => {
    const user = userEvent.setup();
    const onQueryChange = vi.fn();
    render(<Grid onQueryChange={onQueryChange} />);
    await user.type(screen.getByRole('searchbox', { name: 'Search rows' }), 'Person 01');
    expect(onQueryChange).toHaveBeenLastCalledWith('Person 01');
    expect(screen.getByRole('status')).toHaveTextContent('Showing 10 of 100 rows');
    expect(grid()).toHaveAttribute('aria-rowcount', '11');

    await user.click(screen.getByRole('combobox', { name: 'Filter by Team' }));
    await user.click(screen.getByRole('option', { name: 'Platform' }));
    expect(screen.getByRole('status')).toHaveTextContent('Showing 3 of 100 rows');
    expect(screen.getByRole('combobox', { name: 'Filter by Team' })).toHaveTextContent(
      'Team: Platform',
    );

    await user.click(screen.getByRole('combobox', { name: 'Filter by Team' }));
    await user.click(screen.getByRole('option', { name: 'All' }));
    expect(screen.getByRole('status')).toHaveTextContent('Showing 10 of 100 rows');
  });

  it('shows the empty state and moves focus back to the header when rows disappear', async () => {
    const user = userEvent.setup();
    render(<Grid emptyState="Nobody matches" />);
    await user.click(cell(3, 0));
    await user.type(screen.getByRole('searchbox', { name: 'Search rows' }), 'zzz');
    expect(screen.getByRole('gridcell', { name: 'Nobody matches' })).toHaveAttribute(
      'aria-colspan',
      '4',
    );
    expect(cell(0, 0)).toHaveAttribute('tabindex', '0');
  });

  it('selects several rows with checkboxes, Space and Ctrl+A', async () => {
    const user = userEvent.setup();
    const onSelectionChange = vi.fn();
    render(
      <Grid
        selectionMode="multiple"
        defaultSelectedIds={['p2']}
        onSelectionChange={onSelectionChange}
      />,
    );
    expect(grid()).toHaveAttribute('aria-multiselectable', 'true');
    expect(grid()).toHaveAttribute('aria-colcount', '5');
    const selectAll = screen.getByRole('checkbox', { name: 'Select all rows' });
    expect(selectAll).toBePartiallyChecked();
    expect(screen.getAllByRole('row')[2]).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('status')).toHaveTextContent('100 rows · 1 selected');

    await user.click(screen.getByRole('checkbox', { name: 'Select Person 001' }));
    expect(onSelectionChange).toHaveBeenLastCalledWith(['p2', 'p1']);
    await user.click(cell(3, 1));
    await user.keyboard(' ');
    expect(onSelectionChange).toHaveBeenLastCalledWith(['p2', 'p1', 'p3']);
    await user.keyboard(' ');
    expect(onSelectionChange).toHaveBeenLastCalledWith(['p2', 'p1']);

    await user.keyboard('{Control>}a{/Control}');
    expect(onSelectionChange).toHaveBeenLastCalledWith(expect.arrayContaining(['p100']));
    expect(selectAll).toBeChecked();
    await user.click(selectAll);
    expect(onSelectionChange).toHaveBeenLastCalledWith([]);
    expect(cell(0, 0)).toHaveFocus();
    await user.keyboard('{Control>}{Home}{/Control} ');
    expect(selectAll).toBeChecked();
  });

  it('selects one row at a time and activates rows with Enter', async () => {
    const user = userEvent.setup();
    const onRowActivate = vi.fn();
    const onSelectionChange = vi.fn();
    render(
      <Grid
        selectionMode="single"
        onRowActivate={onRowActivate}
        onSelectionChange={onSelectionChange}
      />,
    );
    expect(screen.queryByRole('checkbox')).not.toBeInTheDocument();
    await user.click(cell(2, 1));
    expect(onSelectionChange).toHaveBeenLastCalledWith(['p2']);
    expect(screen.getAllByRole('row')[2]).toHaveAttribute('aria-selected', 'true');
    await user.keyboard('{ArrowDown} ');
    expect(onSelectionChange).toHaveBeenLastCalledWith(['p3']);
    await user.keyboard('{Enter}');
    expect(onRowActivate).toHaveBeenCalledWith(people[2]);
    await user.keyboard('{Control>}a{/Control}');
    expect(onSelectionChange).toHaveBeenCalledTimes(2);
    await user.click(cell(0, 0));
    expect(onSelectionChange).toHaveBeenCalledTimes(2);
  });

  it('resizes columns with Alt+arrows and by dragging, within limits', async () => {
    const user = userEvent.setup();
    const onColumnWidthsChange = vi.fn();
    render(
      <Grid onColumnWidthsChange={onColumnWidthsChange} defaultColumnWidths={{ name: 200 }} />,
    );
    const template = () => grid().style.getPropertyValue('--nx-grid-template');
    expect(template()).toBe('200px 160px 160px 160px');
    await user.click(cell(0, 0));
    await user.keyboard('{Alt>}{ArrowRight}{ArrowRight}{/Alt}');
    expect(template()).toBe('232px 160px 160px 160px');
    expect(screen.getByRole('columnheader', { name: 'Name' })).toHaveAttribute(
      'aria-sort',
      'ascending',
    );

    await user.keyboard('{ArrowRight}{ArrowRight}');
    for (let index = 0; index < 8; index += 1) await user.keyboard('{Alt>}{ArrowLeft}{/Alt}');
    expect(template()).toBe('232px 160px 80px 160px');
    await user.keyboard('{ArrowRight}{Alt>}{ArrowRight}{/Alt}');
    expect(template()).toBe('232px 160px 80px 160px');
    expect(cell(0, 3)).toHaveFocus();

    const resizer = cell(0, 1).querySelector('[class~="resizer"]');
    if (!resizer) throw new Error('resizer missing');
    fireEvent.pointerDown(resizer, { clientX: 100 });
    fireEvent.pointerMove(window, { clientX: 150 });
    fireEvent.pointerMove(window, { clientX: 140 });
    fireEvent.pointerUp(window);
    fireEvent.pointerMove(window, { clientX: 400 });
    expect(template()).toBe('232px 200px 80px 160px');
    expect(onColumnWidthsChange).toHaveBeenLastCalledWith({ name: 232, salary: 80, team: 200 });
    fireEvent.click(resizer);
    expect(screen.getByRole('columnheader', { name: 'Team' })).toHaveAttribute('aria-sort', 'none');
    expect(cell(0, 3).querySelector('[class~="resizer"]')).toBeNull();
  });

  it('shows skeleton rows while loading', () => {
    render(<Grid loading labels={{ loading: 'Fetching people' }} />);
    expect(grid()).toHaveAttribute('aria-busy', 'true');
    expect(screen.getByText('Fetching people')).toBeInTheDocument();
    expect(rowNames()).toEqual([]);
  });

  it('hides the toolbar on request and shows custom actions', () => {
    const { rerender } = render(<Grid toolbar={false} />);
    expect(screen.queryByRole('searchbox')).not.toBeInTheDocument();
    rerender(<Grid toolbarActions={<button type="button">Export</button>} />);
    expect(screen.getByRole('button', { name: 'Export' })).toBeInTheDocument();
  });

  it('has no axe violations', async () => {
    const { container } = render(<Grid selectionMode="multiple" />);
    await expectNoA11yViolations(container);
  });
});
