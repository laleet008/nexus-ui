import type { Meta, StoryObj } from '@storybook/react-vite';
import { useMemo, useState } from 'react';
import { componentDocs } from '../../docs/componentDocs';
import { TrashIcon } from '../../icons';
import { Avatar } from '../Avatar';
import { Badge } from '../Badge';
import { Button } from '../Button';
import { HStack } from '../Stack';
import { Text } from '../Typography';
import { DataGrid } from './DataGrid';
import type { DataGridColumn } from './dataGridUtils';

interface Employee {
  id: string;
  name: string;
  email: string;
  team: string;
  role: string;
  status: 'Active' | 'On leave' | 'Invited';
  started: Date;
  salary: number;
}

const firstNames = [
  'Ada',
  'Grace',
  'Alan',
  'Katherine',
  'Linus',
  'Margaret',
  'Ken',
  'Barbara',
  'Donald',
  'Frances',
  'Edsger',
  'Radia',
];
const lastNames = [
  'Lovelace',
  'Hopper',
  'Turing',
  'Johnson',
  'Torvalds',
  'Hamilton',
  'Thompson',
  'Liskov',
  'Knuth',
  'Allen',
  'Dijkstra',
  'Perlman',
];
const teams = ['Design', 'Platform', 'Research', 'Growth', 'Support'];
const roles = ['Engineer', 'Designer', 'Manager', 'Analyst', 'Researcher'];
const statuses = ['Active', 'Active', 'Active', 'On leave', 'Invited'] as const;

/** Deterministic sample data, so the stories and visual tests are stable. */
function makeEmployees(count: number): Employee[] {
  return Array.from({ length: count }, (_, index) => {
    const first = firstNames[index % firstNames.length] ?? 'Ada';
    const last = lastNames[(index * 7) % lastNames.length] ?? 'Lovelace';
    return {
      id: `e${String(index + 1)}`,
      name: `${first} ${last}`,
      email: `${first}.${last}${String(index + 1)}@example.com`.toLowerCase(),
      team: teams[(index * 3) % teams.length] ?? 'Design',
      role: roles[(index * 5) % roles.length] ?? 'Engineer',
      status: statuses[index % statuses.length] ?? 'Active',
      started: new Date(2016 + (index % 10), (index * 5) % 12, 1 + (index % 27)),
      salary: 42_000 + ((index * 7919) % 88_000),
    };
  });
}

const statusTone = { Active: 'success', 'On leave': 'warning', Invited: 'info' } as const;
const money = new Intl.NumberFormat('en-GB', {
  style: 'currency',
  currency: 'EUR',
  maximumFractionDigits: 0,
});
const day = new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium' });

const columns: DataGridColumn<Employee>[] = [
  {
    key: 'name',
    header: 'Name',
    value: (row) => row.name,
    rowHeader: true,
    width: 220,
    render: (row) => (
      <HStack gap="2" align="center">
        <Avatar name={row.name} size="xs" decorative />
        <span>{row.name}</span>
      </HStack>
    ),
  },
  { key: 'email', header: 'Email', value: (row) => row.email, width: 260 },
  {
    key: 'team',
    header: 'Team',
    value: (row) => row.team,
    filterOptions: teams.map((team) => ({ value: team, label: team })),
    width: 130,
  },
  { key: 'role', header: 'Role', value: (row) => row.role, width: 130 },
  {
    key: 'status',
    header: 'Status',
    value: (row) => row.status,
    filterOptions: ['Active', 'On leave', 'Invited'].map((status) => ({
      value: status,
      label: status,
    })),
    render: (row) => (
      <Badge tone={statusTone[row.status]} dot size="sm">
        {row.status}
      </Badge>
    ),
    width: 130,
  },
  {
    key: 'started',
    header: 'Started',
    value: (row) => row.started,
    render: (row) => day.format(row.started),
    searchable: false,
    width: 140,
  },
  {
    key: 'salary',
    header: 'Salary',
    value: (row) => row.salary,
    render: (row) => money.format(row.salary),
    numeric: true,
    searchable: false,
    width: 130,
  },
];

const employees = makeEmployees(10_000);

const meta = {
  title: 'Data display/DataGrid',
  component: DataGrid<Employee>,
  parameters: {
    docs: {
      description: {
        component: componentDocs({
          summary:
            'An interactive grid for large data sets, following the WAI-ARIA grid pattern. It sorts, searches, filters by column, selects rows, resizes columns and renders only the rows in view, so 10,000 rows scroll smoothly. Every piece of state can be controlled.',
          whenToUse: [
            'Large tables people work in: admin lists, reports, inventories.',
            'When people need to sort, filter and select many rows.',
          ],
          whenNotToUse: [
            'Small, read-only tables: use Table, which is simpler for screen reader users.',
            'Cells with buttons, links or inputs: grid cells take focus themselves, so use Table with interactive cells instead.',
          ],
          keyboard: [
            [
              'Tab',
              'Moves into the grid (to the last focused cell) and out again: the grid is one tab stop',
            ],
            ['Arrow keys', 'Move between cells'],
            ['Home / End', 'First or last cell in the row'],
            ['Ctrl + Home / End', 'First or last cell in the grid'],
            ['Page Up / Page Down', 'Move a page of rows'],
            ['Enter or Space on a header', 'Sort by that column, then reverse'],
            ['Alt + Left / Right on a header', 'Narrow or widen the column'],
            ['Space on a row', 'Select or deselect the row'],
            ['Enter on a row', 'Activate the row (`onRowActivate`), or select it'],
            ['Ctrl/⌘ + A', 'Select or deselect all rows (multiple selection)'],
          ],
          accessibility: [
            'Uses `grid`, `row`, `columnheader`, `rowheader` and `gridcell` roles with `aria-rowcount`/`aria-rowindex`, so screen readers report positions in the full data set even though only visible rows exist in the DOM.',
            'The focused cell always stays rendered, so focus is never lost when scrolling.',
            'Sortable headers report `aria-sort` and describe the sort and resize keys.',
            'Selection uses `aria-selected` on rows (and `aria-multiselectable`), with a highlighted row and a checked box as visual cues.',
            'The row count updates in a polite status region as people search and filter.',
            'Name the grid with `aria-label` or `aria-labelledby`.',
          ],
        }),
      },
    },
  },
  args: {
    'aria-label': 'Employees',
    columns,
    rows: employees.slice(0, 200),
    getRowId: (row) => row.id,
  },
} satisfies Meta<typeof DataGrid<Employee>>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { defaultSort: { key: 'name', direction: 'ascending' } },
};

function BulkActionsDemo() {
  const [rows, setRows] = useState(() => employees.slice(0, 500));
  const [selected, setSelected] = useState<readonly string[]>([]);
  const [opened, setOpened] = useState<Employee | null>(null);
  return (
    <div style={{ display: 'grid', gap: '0.75rem' }}>
      <DataGrid
        aria-label="Employees"
        columns={columns}
        rows={rows}
        getRowId={(row) => row.id}
        selectionMode="multiple"
        selectedIds={selected}
        onSelectionChange={setSelected}
        onRowActivate={setOpened}
        height={480}
        toolbarActions={
          <Button
            size="sm"
            variant="danger"
            startIcon={<TrashIcon />}
            disabled={selected.length === 0}
            onClick={() => {
              setRows((current) => current.filter((row) => !selected.includes(row.id)));
              setSelected([]);
            }}
          >
            Remove selected
          </Button>
        }
      />
      <Text size="sm" tone="muted" aria-live="polite">
        {opened ? `Opened ${opened.name} (Enter on a row)` : 'Press Enter on a row to open it.'}
      </Text>
    </div>
  );
}

export const MultipleSelection: Story = { render: () => <BulkActionsDemo /> };

export const SingleSelection: Story = {
  render: () => (
    <DataGrid
      aria-label="Choose an owner"
      columns={columns.slice(0, 4)}
      rows={employees.slice(0, 50)}
      getRowId={(row) => row.id}
      selectionMode="single"
      defaultSelectedIds={['e3']}
      height={320}
    />
  ),
};

export const TenThousandRows: Story = {
  render: () => (
    <DataGrid
      aria-label="All employees"
      columns={columns}
      rows={employees}
      getRowId={(row) => row.id}
      selectionMode="multiple"
      height={520}
      rowHeight={36}
    />
  ),
};

function ControlledDemo() {
  const [query, setQuery] = useState('grace');
  const [filters, setFilters] = useState<Record<string, string | null>>({ team: 'Platform' });
  const [widths, setWidths] = useState<Record<string, number>>({ name: 260 });
  const summary = useMemo(
    () =>
      `Search “${query}”, team ${filters.team ?? 'any'}, name column ${String(widths.name ?? 220)}px`,
    [query, filters, widths],
  );
  return (
    <div style={{ display: 'grid', gap: '0.75rem' }}>
      <DataGrid
        aria-label="Employees, controlled"
        columns={columns}
        rows={employees.slice(0, 1000)}
        getRowId={(row) => row.id}
        query={query}
        onQueryChange={setQuery}
        columnFilters={filters}
        onColumnFiltersChange={setFilters}
        columnWidths={widths}
        onColumnWidthsChange={setWidths}
        height={360}
      />
      <Text size="sm" tone="muted">
        {summary}
      </Text>
    </div>
  );
}

export const ControlledState: Story = { render: () => <ControlledDemo /> };

export const Loading: Story = {
  render: () => (
    <DataGrid
      aria-label="Employees"
      columns={columns}
      rows={[]}
      getRowId={(row) => row.id}
      loading
      height={280}
    />
  ),
};

export const Empty: Story = {
  render: () => (
    <DataGrid
      aria-label="Employees"
      columns={columns}
      rows={employees.slice(0, 100)}
      getRowId={(row) => row.id}
      defaultQuery="nobody-has-this-name"
      emptyState="No employees match your search."
      height={280}
    />
  ),
};
