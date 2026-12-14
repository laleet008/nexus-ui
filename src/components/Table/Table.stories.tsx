import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { componentDocs } from '../../docs/componentDocs';
import { SearchIcon } from '../../icons';
import { Badge } from '../Badge';
import { Checkbox } from '../Checkbox';
import { EmptyState } from '../EmptyState';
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

interface Invoice {
  id: string;
  customer: string;
  status: 'Paid' | 'Pending' | 'Overdue';
  issued: Date;
  amount: number;
}

const invoices: Invoice[] = [
  {
    id: 'INV-1042',
    customer: 'Acme Corporation',
    status: 'Paid',
    issued: new Date('2026-11-02'),
    amount: 1250,
  },
  {
    id: 'INV-1043',
    customer: 'Globex',
    status: 'Pending',
    issued: new Date('2026-11-09'),
    amount: 480.5,
  },
  {
    id: 'INV-1044',
    customer: 'Initech',
    status: 'Overdue',
    issued: new Date('2026-10-21'),
    amount: 3120,
  },
  {
    id: 'INV-1045',
    customer: 'Umbrella Health',
    status: 'Paid',
    issued: new Date('2026-11-15'),
    amount: 760,
  },
  {
    id: 'INV-1046',
    customer: 'Stark Logistics',
    status: 'Pending',
    issued: new Date('2026-11-28'),
    amount: 2045.75,
  },
];

const statusTone = { Paid: 'success', Pending: 'warning', Overdue: 'danger' } as const;
const money = new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'EUR' });
const day = new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium' });

const meta = {
  title: 'Data display/Table',
  component: Table,
  subcomponents: { TableHead, TableBody, TableFoot, TableRow, TableHeaderCell, TableCell },
  parameters: {
    docs: {
      description: {
        component: componentDocs({
          summary:
            'A semantic HTML table for reading and comparing records. Add sorting with `useTableSort` and `TableHeaderCell`’s `onSort`. For keyboard grid navigation, column resizing, filtering or thousands of rows, use DataGrid.',
          whenToUse: ['Records people scan and compare across columns: invoices, users, orders.'],
          whenNotToUse: [
            'Page layout: use Grid or Stack.',
            'Large or editable data sets: use DataGrid.',
            'One record’s details: use a description list or Stat.',
          ],
          keyboard: [
            [
              'Tab',
              'Moves to sort buttons and controls in cells; to the table itself when it scrolls',
            ],
            ['Arrow keys', 'Scroll the focused table region'],
            ['Enter / Space', 'Sorts by the focused column'],
          ],
          accessibility: [
            'Give every table a `caption` (hide it with `captionHidden` if the page heading already says it); it names the table and its scroll region.',
            'Header cells get `scope="col"` in the head and `scope="row"` in the body, so screen readers read the right headers with each cell.',
            'Sortable headers hold a real button and report `aria-sort`; the arrow icon is decorative.',
            'When the table overflows, its container becomes a focusable, named region so keyboard users can scroll it (WCAG 2.1.1).',
            'Selected rows are highlighted with an edge bar too; the checkbox carries the state for assistive technology.',
          ],
        }),
      },
    },
  },
} satisfies Meta<typeof Table>;

export default meta;
type Story = StoryObj<typeof meta>;

function InvoiceRows({ rows }: { rows: readonly Invoice[] }) {
  return rows.map((invoice) => (
    <TableRow key={invoice.id}>
      <TableHeaderCell>{invoice.id}</TableHeaderCell>
      <TableCell>{invoice.customer}</TableCell>
      <TableCell>
        <Badge tone={statusTone[invoice.status]} dot>
          {invoice.status}
        </Badge>
      </TableCell>
      <TableCell>{day.format(invoice.issued)}</TableCell>
      <TableCell numeric>{money.format(invoice.amount)}</TableCell>
    </TableRow>
  ));
}

function InvoiceHead() {
  return (
    <TableHead>
      <TableRow>
        <TableHeaderCell>Invoice</TableHeaderCell>
        <TableHeaderCell>Customer</TableHeaderCell>
        <TableHeaderCell>Status</TableHeaderCell>
        <TableHeaderCell>Issued</TableHeaderCell>
        <TableHeaderCell numeric>Amount</TableHeaderCell>
      </TableRow>
    </TableHead>
  );
}

export const Default: Story = {
  render: (args) => (
    <Table {...args} caption="Recent invoices">
      <InvoiceHead />
      <TableBody>
        <InvoiceRows rows={invoices} />
      </TableBody>
      <TableFoot>
        <TableRow>
          <TableHeaderCell colSpan={4}>Total</TableHeaderCell>
          <TableCell numeric>
            {money.format(invoices.reduce((sum, invoice) => sum + invoice.amount, 0))}
          </TableCell>
        </TableRow>
      </TableFoot>
    </Table>
  ),
};

export const Variants: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: '2rem' }}>
      {(['plain', 'striped', 'bordered'] as const).map((variant) => (
        <Table key={variant} caption={`variant="${variant}"`} variant={variant} hoverable>
          <InvoiceHead />
          <TableBody>
            <InvoiceRows rows={invoices.slice(0, 3)} />
          </TableBody>
        </Table>
      ))}
    </div>
  ),
};

export const Density: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: '2rem' }}>
      {(['compact', 'regular', 'relaxed'] as const).map((density) => (
        <Table key={density} caption={`density="${density}"`} density={density}>
          <InvoiceHead />
          <TableBody>
            <InvoiceRows rows={invoices.slice(0, 2)} />
          </TableBody>
        </Table>
      ))}
    </div>
  ),
};

function SortableDemo() {
  const { rows, getSortProps } = useTableSort(
    invoices,
    {
      id: (row) => row.id,
      customer: (row) => row.customer,
      status: (row) => row.status,
      issued: (row) => row.issued,
      amount: (row) => row.amount,
    },
    { initial: { key: 'issued', direction: 'descending' }, allowUnsorted: true },
  );
  return (
    <Table caption="Invoices, sortable" hoverable>
      <TableHead>
        <TableRow>
          <TableHeaderCell {...getSortProps('id')}>Invoice</TableHeaderCell>
          <TableHeaderCell {...getSortProps('customer')}>Customer</TableHeaderCell>
          <TableHeaderCell {...getSortProps('status')}>Status</TableHeaderCell>
          <TableHeaderCell {...getSortProps('issued')}>Issued</TableHeaderCell>
          <TableHeaderCell numeric {...getSortProps('amount')}>
            Amount
          </TableHeaderCell>
        </TableRow>
      </TableHead>
      <TableBody>
        <InvoiceRows rows={rows} />
      </TableBody>
    </Table>
  );
}

export const Sortable: Story = { render: () => <SortableDemo /> };

function SelectableDemo() {
  const [selected, setSelected] = useState<string[]>(['INV-1043']);
  const all = selected.length === invoices.length;
  return (
    <Table caption="Select invoices to export">
      <TableHead>
        <TableRow>
          <TableHeaderCell style={{ inlineSize: '1%' }}>
            <Checkbox
              aria-label="Select all invoices"
              checked={all}
              indeterminate={selected.length > 0 && !all}
              onCheckedChange={(checked) => {
                setSelected(checked ? invoices.map((invoice) => invoice.id) : []);
              }}
            />
          </TableHeaderCell>
          <TableHeaderCell>Invoice</TableHeaderCell>
          <TableHeaderCell>Customer</TableHeaderCell>
          <TableHeaderCell numeric>Amount</TableHeaderCell>
        </TableRow>
      </TableHead>
      <TableBody>
        {invoices.map((invoice) => {
          const isSelected = selected.includes(invoice.id);
          return (
            <TableRow key={invoice.id} selected={isSelected}>
              <TableCell>
                <Checkbox
                  aria-label={`Select ${invoice.id}`}
                  checked={isSelected}
                  onCheckedChange={(checked) => {
                    setSelected((current) =>
                      checked
                        ? [...current, invoice.id]
                        : current.filter((id) => id !== invoice.id),
                    );
                  }}
                />
              </TableCell>
              <TableHeaderCell>{invoice.id}</TableHeaderCell>
              <TableCell>{invoice.customer}</TableCell>
              <TableCell numeric>{money.format(invoice.amount)}</TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
}

export const SelectableRows: Story = { render: () => <SelectableDemo /> };

export const StickyHeaderAndColumn: Story = {
  render: () => (
    <div style={{ maxInlineSize: '32rem' }}>
      <Table
        caption="Monthly usage by team"
        stickyHeader
        stickyFirstColumn
        maxHeight="16rem"
        density="compact"
      >
        <TableHead>
          <TableRow>
            <TableHeaderCell>Team</TableHeaderCell>
            {['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug'].map((month) => (
              <TableHeaderCell key={month} numeric>
                {month}
              </TableHeaderCell>
            ))}
          </TableRow>
        </TableHead>
        <TableBody>
          {[
            'Design',
            'Platform',
            'Growth',
            'Support',
            'Data',
            'Mobile',
            'Security',
            'Finance',
            'Legal',
            'People',
          ].map((team, row) => (
            <TableRow key={team}>
              <TableHeaderCell>{team}</TableHeaderCell>
              {Array.from({ length: 8 }, (_, column) => (
                <TableCell key={column} numeric>
                  {((row + 3) * (column + 7) * 37) % 1000}
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  ),
};

export const Loading: Story = {
  render: () => (
    <Table caption="Recent invoices">
      <InvoiceHead />
      <TableBody columns={5} loading loadingLabel="Loading invoices" />
    </Table>
  ),
};

export const Empty: Story = {
  render: () => (
    <Table caption="Search results">
      <InvoiceHead />
      <TableBody
        columns={5}
        emptyState={
          <EmptyState
            icon={<SearchIcon />}
            title="No invoices match"
            description="Try a different customer name or date range."
            size="sm"
          />
        }
      />
    </Table>
  ),
};
