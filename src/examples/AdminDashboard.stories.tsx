import type { Meta, StoryObj } from '@storybook/react-vite';
import { useMemo, useState } from 'react';
import {
  Alert,
  Avatar,
  Badge,
  Button,
  ButtonGroup,
  Card,
  CardBody,
  CardHeader,
  CommandPalette,
  Container,
  DataGrid,
  Grid,
  GridItem,
  Heading,
  Kbd,
  Menu,
  MenuContent,
  MenuItem,
  MenuSeparator,
  MenuTrigger,
  Navbar,
  NavbarLink,
  Popover,
  PopoverContent,
  PopoverTrigger,
  Progress,
  Sidebar,
  SidebarGroup,
  SidebarItem,
  SidebarSection,
  Stat,
  StatGroup,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
  Text,
  Timeline,
  TimelineItem,
  ToastProvider,
  useTableSort,
  useToast,
  VStack,
  type CommandItem,
  type DataGridColumn,
} from '../components';
import {
  BellIcon,
  ChartIcon,
  CreditCardIcon,
  FolderIcon,
  HomeIcon,
  InboxIcon,
  LogOutIcon,
  SettingsIcon,
  UserIcon,
  UsersIcon,
} from '../icons';
import styles from './examples.module.css';

type Range = '7d' | '30d' | '90d';

/** Figures per range; a real app would fetch these. */
const kpis: Record<
  Range,
  { revenue: number; orders: number; customers: number; refunds: number; trend: number[] }
> = {
  '7d': {
    revenue: 18_420,
    orders: 312,
    customers: 1_284,
    refunds: 0.012,
    trend: [2.1, 2.4, 2.2, 2.8, 2.6, 3.1, 3.2],
  },
  '30d': {
    revenue: 76_910,
    orders: 1_340,
    customers: 1_284,
    refunds: 0.018,
    trend: [52, 55, 54, 58, 61, 60, 63, 66, 64, 69, 72, 76.9],
  },
  '90d': {
    revenue: 221_300,
    orders: 3_905,
    customers: 1_284,
    refunds: 0.021,
    trend: [180, 176, 185, 190, 188, 196, 201, 205, 210, 214, 218, 221.3],
  },
};

const deltas: Record<Range, [number, number, number, number]> = {
  '7d': [0.084, 0.052, 0.011, -0.004],
  '30d': [0.126, 0.071, 0.034, 0.002],
  '90d': [0.193, 0.142, 0.088, 0.006],
};

const money = new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'EUR' });

interface Order {
  id: string;
  customer: string;
  status: 'Paid' | 'Pending' | 'Refunded';
  total: number;
}

const orders: Order[] = [
  { id: '#4821', customer: 'Ada Lovelace', status: 'Paid', total: 249 },
  { id: '#4820', customer: 'Alan Turing', status: 'Pending', total: 1_120 },
  { id: '#4819', customer: 'Grace Hopper', status: 'Paid', total: 89.5 },
  { id: '#4818', customer: 'Katherine Johnson', status: 'Refunded', total: 430 },
  { id: '#4817', customer: 'Margaret Hamilton', status: 'Paid', total: 2_310 },
];

const orderTone = { Paid: 'success', Pending: 'warning', Refunded: 'neutral' } as const;

interface Customer {
  id: string;
  name: string;
  plan: string;
  seats: number;
  mrr: number;
}

const plans = ['Starter', 'Team', 'Enterprise'];
const customerNames = ['Acme', 'Globex', 'Initech', 'Umbrella', 'Hooli', 'Stark', 'Wayne', 'Wonka'];
const customers: Customer[] = Array.from({ length: 240 }, (_, index) => {
  const plan = plans[index % 3] ?? 'Starter';
  const seats = 3 + ((index * 37) % 180);
  return {
    id: `c${String(index)}`,
    name: `${customerNames[index % customerNames.length] ?? 'Acme'} ${String(Math.floor(index / 8) + 1)}`,
    plan,
    seats,
    mrr: seats * (plan === 'Enterprise' ? 24 : plan === 'Team' ? 12 : 0),
  };
});

const customerColumns: DataGridColumn<Customer>[] = [
  { key: 'name', header: 'Customer', value: (row) => row.name, rowHeader: true, width: 200 },
  {
    key: 'plan',
    header: 'Plan',
    value: (row) => row.plan,
    filterOptions: plans.map((plan) => ({ value: plan, label: plan })),
    width: 140,
  },
  { key: 'seats', header: 'Seats', value: (row) => row.seats, numeric: true, width: 110 },
  {
    key: 'mrr',
    header: 'MRR',
    value: (row) => row.mrr,
    render: (row) => money.format(row.mrr),
    numeric: true,
    searchable: false,
    width: 130,
  },
];

function RecentOrders() {
  const { rows, getSortProps } = useTableSort(orders, {
    customer: (row) => row.customer,
    total: (row) => row.total,
  });
  return (
    <Table caption="Recent orders" captionHidden hoverable density="compact">
      <TableHead>
        <TableRow>
          <TableHeaderCell>Order</TableHeaderCell>
          <TableHeaderCell {...getSortProps('customer')}>Customer</TableHeaderCell>
          <TableHeaderCell>Status</TableHeaderCell>
          <TableHeaderCell numeric {...getSortProps('total')}>
            Total
          </TableHeaderCell>
        </TableRow>
      </TableHead>
      <TableBody>
        {rows.map((order) => (
          <TableRow key={order.id}>
            <TableHeaderCell>{order.id}</TableHeaderCell>
            <TableCell>{order.customer}</TableCell>
            <TableCell>
              <Badge tone={orderTone[order.status]} dot size="sm">
                {order.status}
              </Badge>
            </TableCell>
            <TableCell numeric>{money.format(order.total)}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

function Notifications() {
  return (
    <Popover placement="bottom-end">
      <PopoverTrigger variant="ghost" aria-label="Notifications, 2 unread">
        <BellIcon aria-hidden="true" />
      </PopoverTrigger>
      <PopoverContent title="Notifications" showClose>
        <Timeline aria-label="Latest notifications" density="compact">
          <TimelineItem title="Payout of €12,400 sent" time="10 min ago" tone="success" />
          <TimelineItem title="Invoice #4820 is overdue" time="1 hour ago" tone="warning" />
        </Timeline>
      </PopoverContent>
    </Popover>
  );
}

function AccountMenu() {
  return (
    <Menu>
      <MenuTrigger variant="ghost" aria-label="Account: Ana Lima">
        <Avatar name="Ana Lima" size="xs" decorative />
      </MenuTrigger>
      <MenuContent>
        <MenuItem icon={<UserIcon />}>Profile</MenuItem>
        <MenuItem icon={<SettingsIcon />}>Settings</MenuItem>
        <MenuSeparator />
        <MenuItem icon={<LogOutIcon />}>Sign out</MenuItem>
      </MenuContent>
    </Menu>
  );
}

function Dashboard() {
  const toast = useToast();
  const [range, setRange] = useState<Range>('30d');
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [showNotice, setShowNotice] = useState(true);
  const figures = kpis[range];
  const [revenueDelta, ordersDelta, customersDelta, refundsDelta] = deltas[range];
  const period = {
    '7d': 'vs previous 7 days',
    '30d': 'vs previous 30 days',
    '90d': 'vs previous quarter',
  }[range];

  const commands = useMemo<CommandItem[]>(
    () => [
      ...(['7d', '30d', '90d'] as const).map((value) => ({
        id: `range-${value}`,
        label: `Show last ${value.replace('d', ' days')}`,
        group: 'View',
        icon: <ChartIcon />,
        onSelect: () => {
          setRange(value);
        },
      })),
      {
        id: 'export',
        label: 'Export orders as CSV',
        group: 'Actions',
        icon: <FolderIcon />,
        shortcut: ['mod', 'e'],
        onSelect: () => {
          toast.success('Export started', { description: 'We’ll email you the file.' });
        },
      },
      {
        id: 'invite',
        label: 'Invite a teammate',
        group: 'Actions',
        icon: <UsersIcon />,
        onSelect: () => {
          toast.show({ title: 'Invitation sent to the team inbox', tone: 'info' });
        },
      },
    ],
    [toast],
  );

  return (
    <div className={styles.app}>
      <Sidebar
        aria-label="Workspace"
        collapsible
        header={
          <Text as="span" weight="semibold">
            Nexus Commerce
          </Text>
        }
        footer={
          <Text as="span" size="sm" tone="muted">
            Press <Kbd keys={['mod', 'k']} /> for commands
          </Text>
        }
      >
        <SidebarSection title="Store">
          <SidebarItem href="#overview" icon={<HomeIcon />} current>
            Overview
          </SidebarItem>
          <SidebarItem href="#orders" icon={<InboxIcon />} badge={4}>
            Orders
          </SidebarItem>
          <SidebarGroup label="Customers" icon={<UsersIcon />}>
            <SidebarItem href="#all">All customers</SidebarItem>
            <SidebarItem href="#segments">Segments</SidebarItem>
          </SidebarGroup>
          <SidebarItem href="#reports" icon={<ChartIcon />}>
            Reports
          </SidebarItem>
        </SidebarSection>
        <SidebarSection title="Admin">
          <SidebarItem href="#billing" icon={<CreditCardIcon />}>
            Billing
          </SidebarItem>
          <SidebarItem href="#settings" icon={<SettingsIcon />}>
            Settings
          </SidebarItem>
        </SidebarSection>
      </Sidebar>

      <div className={styles.main}>
        <Navbar
          navLabel="Sections"
          sticky
          actions={
            <>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  setPaletteOpen(true);
                }}
              >
                Search… <Kbd keys={['mod', 'k']} />
              </Button>
              <Notifications />
              <AccountMenu />
            </>
          }
        >
          <NavbarLink href="#overview" current>
            Overview
          </NavbarLink>
          <NavbarLink href="#analytics">Analytics</NavbarLink>
          <NavbarLink href="#marketing">Marketing</NavbarLink>
        </Navbar>

        <Container as="main" size="xl" className={styles.content}>
          <div className={styles.pageHeader}>
            <div>
              <Heading level={1} size="2xl">
                Overview
              </Heading>
              <Text tone="muted">How the store is doing, updated every hour.</Text>
            </div>
            <ButtonGroup attached aria-label="Date range">
              {(['7d', '30d', '90d'] as const).map((value) => (
                <Button
                  key={value}
                  size="sm"
                  variant={range === value ? 'primary' : 'secondary'}
                  aria-pressed={range === value}
                  onClick={() => {
                    setRange(value);
                  }}
                >
                  {value.replace('d', ' days')}
                </Button>
              ))}
            </ButtonGroup>
          </div>

          {showNotice && (
            <Alert
              tone="info"
              title="Payouts move to weekly on 1 January"
              onDismiss={() => {
                setShowNotice(false);
              }}
            >
              You’ll receive one transfer every Monday instead of daily transfers.
            </Alert>
          )}

          <StatGroup aria-label="Key figures" minItemWidth="13rem">
            <Stat
              variant="card"
              icon={<CreditCardIcon />}
              label="Revenue"
              value={figures.revenue}
              format={{ style: 'currency', currency: 'EUR', notation: 'compact' }}
              delta={revenueDelta}
              deltaLabel={period}
              trend={figures.trend}
              locale="en-GB"
            />
            <Stat
              variant="card"
              icon={<InboxIcon />}
              label="Orders"
              value={figures.orders}
              delta={ordersDelta}
              deltaLabel={period}
              locale="en-GB"
            />
            <Stat
              variant="card"
              icon={<UsersIcon />}
              label="Active customers"
              value={figures.customers}
              delta={customersDelta}
              deltaLabel={period}
              locale="en-GB"
            />
            <Stat
              variant="card"
              label="Refund rate"
              value={figures.refunds}
              format={{ style: 'percent', maximumFractionDigits: 1 }}
              delta={refundsDelta}
              increaseIsGood={false}
              deltaLabel={period}
              locale="en-GB"
            />
          </StatGroup>

          <Grid columns={{ base: 1, lg: 3 }} gap="6">
            <GridItem colSpan={{ base: 1, lg: 2 }}>
              <Card as="section" aria-labelledby="orders-heading">
                <CardHeader
                  headingLevel={2}
                  title={<span id="orders-heading">Recent orders</span>}
                  description="The latest five orders across all channels."
                  action={
                    <Button size="sm" variant="ghost" href="#orders" as="a">
                      View all
                    </Button>
                  }
                />
                <RecentOrders />
              </Card>
            </GridItem>
            <Card as="section" aria-labelledby="quota-heading">
              <CardHeader
                headingLevel={2}
                title={<span id="quota-heading">Plan usage</span>}
                description="Resets on 1 January."
              />
              <CardBody>
                <VStack gap="4" align="stretch">
                  <Progress label="Orders processed" value={1_340} max={2_000} showValue />
                  <Progress label="Storage" value={38} showValue tone="success" />
                  <Progress label="API requests" value={91} showValue tone="warning" />
                </VStack>
              </CardBody>
            </Card>
          </Grid>

          <Card as="section" aria-labelledby="customers-heading" padding="md">
            <CardHeader
              headingLevel={2}
              title={<span id="customers-heading">Customers</span>}
              description="Search, filter by plan and sort any column. Arrow keys move between cells."
            />
            <CardBody>
              <DataGrid
                aria-labelledby="customers-heading"
                columns={customerColumns}
                rows={customers}
                getRowId={(row) => row.id}
                selectionMode="multiple"
                height={360}
                defaultSort={{ key: 'mrr', direction: 'descending' }}
                onRowActivate={(row) => {
                  toast.show({ title: `Opening ${row.name}`, tone: 'info' });
                }}
              />
            </CardBody>
          </Card>
        </Container>
      </div>

      <CommandPalette
        items={commands}
        open={paletteOpen}
        onOpenChange={setPaletteOpen}
        title="Command palette"
      />
    </div>
  );
}

const meta = {
  title: 'Examples/Admin dashboard',
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'A store admin built only from Nexus UI: Sidebar and Navbar, a date-range ButtonGroup, an Alert, Stat cards with a sparkline, a sortable Table, Progress meters, a virtualised DataGrid, notification Popover, account Menu, CommandPalette (⌘K / Ctrl+K) and Toasts.',
      },
    },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const AdminDashboard: Story = {
  name: 'Admin dashboard',
  render: () => (
    <ToastProvider>
      <Dashboard />
    </ToastProvider>
  ),
};
