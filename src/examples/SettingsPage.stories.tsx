import type { Meta, StoryObj } from '@storybook/react-vite';
import { useEffect, useState } from 'react';
import {
  AlertDialog,
  Avatar,
  Badge,
  Banner,
  Button,
  Card,
  CardBody,
  CardFooter,
  CardHeader,
  Checkbox,
  CheckboxGroup,
  ColorPicker,
  Container,
  FileUpload,
  FormField,
  Grid,
  Heading,
  HStack,
  IconButton,
  Input,
  Link,
  List,
  ListItem,
  Modal,
  PasswordInput,
  PinInput,
  Progress,
  Radio,
  RadioGroup,
  Select,
  Switch,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
  TabList,
  TabPanel,
  Tabs,
  Text,
  Textarea,
  TimePicker,
  ToastProvider,
  Tooltip,
  useToast,
  VisuallyHidden,
  VStack,
} from '../components';
import { GlobeIcon, InfoIcon, LockIcon, TrashIcon } from '../icons';
import styles from './examples.module.css';

const timezones = [
  'Europe/Lisbon',
  'Europe/London',
  'Europe/Berlin',
  'America/New_York',
  'America/Los_Angeles',
  'Asia/Tokyo',
  'Australia/Sydney',
].map((zone) => ({ value: zone, label: zone.replace('_', ' ') }));

const sessions = [
  {
    id: 's1',
    device: 'MacBook Pro · Safari',
    place: 'Lisbon, Portugal',
    when: 'This device',
    current: true,
  },
  {
    id: 's2',
    device: 'iPhone 16 · Nexus app',
    place: 'Lisbon, Portugal',
    when: 'Active 2 hours ago',
    current: false,
  },
  {
    id: 's3',
    device: 'Windows · Firefox',
    place: 'Porto, Portugal',
    when: 'Active 6 days ago',
    current: false,
  },
];

const invoices = [
  { id: 'INV-2026-12', date: '1 Dec 2026', amount: '€96.00' },
  { id: 'INV-2026-11', date: '1 Nov 2026', amount: '€96.00' },
  { id: 'INV-2026-10', date: '1 Oct 2026', amount: '€84.00' },
];

function ProfilePanel() {
  const toast = useToast();
  const [name, setName] = useState('Ana Lima');
  const [nameError, setNameError] = useState<string | undefined>();
  const [photo, setPhoto] = useState<File[]>([]);
  const [accent, setAccent] = useState('#5b5bd6');
  const [photoUrl, setPhotoUrl] = useState<string>();
  // A preview URL for the chosen photo, released when it changes.
  useEffect(() => {
    const file = photo[0];
    if (!file) return undefined;
    const url = URL.createObjectURL(file);
    setPhotoUrl(url);
    return () => {
      URL.revokeObjectURL(url);
      setPhotoUrl(undefined);
    };
  }, [photo]);

  return (
    <Card as="section" aria-labelledby="profile-heading">
      <CardHeader
        title={<span id="profile-heading">Profile</span>}
        headingLevel={2}
        description="How you appear to teammates."
        media={<Avatar name={name || 'New user'} src={photoUrl} size="lg" decorative />}
      />
      <CardBody>
        <form
          id="profile-form"
          noValidate
          className={styles.formSection}
          onSubmit={(event) => {
            event.preventDefault();
            if (!name.trim()) {
              setNameError('Enter your name.');
              return;
            }
            toast.success('Profile saved');
          }}
        >
          <FileUpload
            accept="image/png,image/jpeg"
            maxSize={2 * 1024 * 1024}
            value={photo}
            onFilesChange={setPhoto}
            title="Upload a profile photo"
            aria-label="Profile photo"
            showPreviews
          />
          <Grid columns={{ base: 1, md: 2 }} gap="5">
            <FormField label="Full name" error={nameError} required>
              <Input
                autoComplete="name"
                value={name}
                onChange={(event) => {
                  setName(event.target.value);
                  setNameError(undefined);
                }}
              />
            </FormField>
            <FormField label="Email" description="Changing it needs a confirmation.">
              <Input type="email" defaultValue="ana@example.com" autoComplete="email" />
            </FormField>
          </Grid>
          <FormField label="Bio" necessityIndicator="optional" description="Up to 160 characters.">
            <Textarea
              maxLength={160}
              rows={3}
              defaultValue="Product designer working on payments."
            />
          </FormField>
          <Grid columns={{ base: 1, md: 2 }} gap="5">
            <FormField label="Time zone">
              <Select options={timezones} defaultValue="Europe/Lisbon" />
            </FormField>
            <FormField
              label="Accent colour"
              labelAction={
                <Tooltip content="Used for your avatar ring and highlights.">
                  <IconButton label="About accent colour" icon={<InfoIcon />} size="sm" />
                </Tooltip>
              }
            >
              <ColorPicker value={accent} onValueChange={setAccent} />
            </FormField>
          </Grid>
        </form>
      </CardBody>
      <CardFooter justify="end" divided>
        <Button type="submit" form="profile-form">
          Save profile
        </Button>
      </CardFooter>
    </Card>
  );
}

function NotificationsPanel() {
  const toast = useToast();
  const [email, setEmail] = useState(true);
  const [quietHours, setQuietHours] = useState(true);
  return (
    <Card as="section" aria-labelledby="notifications-heading">
      <CardHeader
        title={<span id="notifications-heading">Notifications</span>}
        headingLevel={2}
        description="Choose what reaches you and when."
      />
      <CardBody>
        <VStack gap="6" align="stretch">
          <VStack gap="3" align="stretch">
            <Switch
              checked={email}
              onCheckedChange={setEmail}
              description="Mentions, assignments and replies."
            >
              Email notifications
            </Switch>
            <Switch defaultChecked description="On this browser and the mobile app.">
              Push notifications
            </Switch>
          </VStack>
          <RadioGroup
            label="Summary email"
            defaultValue="daily"
            orientation="horizontal"
            disabled={!email}
          >
            <Radio value="never">Never</Radio>
            <Radio value="daily">Daily</Radio>
            <Radio value="weekly">Weekly</Radio>
          </RadioGroup>
          <CheckboxGroup
            label="Topics"
            defaultValue={['billing', 'security']}
            description="Security alerts are always sent."
          >
            <Checkbox value="product">Product updates</Checkbox>
            <Checkbox value="billing">Billing</Checkbox>
            <Checkbox value="security" disabled>
              Security
            </Checkbox>
          </CheckboxGroup>
          <VStack gap="3" align="stretch">
            <Switch checked={quietHours} onCheckedChange={setQuietHours}>
              Quiet hours
            </Switch>
            <Grid columns={{ base: 1, sm: 2 }} gap="4">
              <FormField label="From" disabled={!quietHours}>
                <TimePicker defaultValue="22:00" step={15} locale="en-GB" />
              </FormField>
              <FormField label="Until" disabled={!quietHours}>
                <TimePicker defaultValue="07:30" step={15} locale="en-GB" />
              </FormField>
            </Grid>
          </VStack>
        </VStack>
      </CardBody>
      <CardFooter justify="end" divided>
        <Button
          onClick={() => {
            toast.success('Notification settings saved');
          }}
        >
          Save notifications
        </Button>
      </CardFooter>
    </Card>
  );
}

function SecurityPanel() {
  const toast = useToast();
  const [twoFactor, setTwoFactor] = useState(false);
  const [verifyOpen, setVerifyOpen] = useState(false);
  const [code, setCode] = useState('');
  const [codeError, setCodeError] = useState(false);
  const [activeSessions, setActiveSessions] = useState(sessions);
  const [deleteText, setDeleteText] = useState('');

  const verify = (value: string) => {
    if (value === '123456') {
      setTwoFactor(true);
      setVerifyOpen(false);
      setCode('');
      toast.success('Two-factor authentication is on');
    } else {
      setCodeError(true);
    }
  };

  return (
    <VStack gap="6" align="stretch">
      <Card as="section" aria-labelledby="password-heading">
        <CardHeader title={<span id="password-heading">Password</span>} headingLevel={2} />
        <CardBody>
          <form
            id="password-form"
            className={styles.formSection}
            onSubmit={(event) => {
              event.preventDefault();
              toast.success('Password updated');
            }}
          >
            <FormField label="Current password">
              <PasswordInput autoComplete="current-password" />
            </FormField>
            <FormField
              label="New password"
              description="At least 12 characters. A phrase is easiest to remember."
            >
              <PasswordInput autoComplete="new-password" showStrength />
            </FormField>
          </form>
        </CardBody>
        <CardFooter justify="end" divided>
          <Button type="submit" form="password-form" variant="secondary">
            Update password
          </Button>
        </CardFooter>
      </Card>

      <Card as="section" aria-labelledby="mfa-heading">
        <CardHeader
          title={<span id="mfa-heading">Two-factor authentication</span>}
          headingLevel={2}
          description="Ask for a code from your authenticator app when signing in."
          action={
            twoFactor ? (
              <Badge tone="success" dot>
                On
              </Badge>
            ) : (
              <Badge>Off</Badge>
            )
          }
        />
        <CardBody>
          <Switch
            checked={twoFactor}
            onCheckedChange={(checked) => {
              if (checked) setVerifyOpen(true);
              else {
                setTwoFactor(false);
                toast.show({ title: 'Two-factor authentication is off', tone: 'warning' });
              }
            }}
          >
            Require a code at sign-in
          </Switch>
        </CardBody>
      </Card>

      <Modal
        open={verifyOpen}
        onOpenChange={(open) => {
          setVerifyOpen(open);
          setCodeError(false);
        }}
        title="Enter the 6-digit code"
        description="Open your authenticator app and type the code for Nexus. (For this demo, use 123456.)"
        size="sm"
        footer={
          <Button
            onClick={() => {
              verify(code);
            }}
            disabled={code.length < 6}
          >
            Verify
          </Button>
        }
      >
        <VStack gap="2" align="start">
          <PinInput
            length={6}
            otp
            value={code}
            onValueChange={(value) => {
              setCode(value);
              setCodeError(false);
            }}
            onComplete={verify}
            invalid={codeError}
          />
          {codeError && (
            <Text size="sm" tone="danger" role="alert">
              That code didn’t match. Check the app and try again.
            </Text>
          )}
        </VStack>
      </Modal>

      <Card as="section" aria-labelledby="sessions-heading">
        <CardHeader
          title={<span id="sessions-heading">Where you’re signed in</span>}
          headingLevel={2}
        />
        <List aria-labelledby="sessions-heading" variant="divided">
          {activeSessions.map((session) => (
            <ListItem
              key={session.id}
              start={<GlobeIcon />}
              description={`${session.place} · ${session.when}`}
              end={
                session.current ? (
                  <Badge tone="accent">Current</Badge>
                ) : (
                  <Button
                    size="sm"
                    variant="ghost"
                    aria-label={`Sign out ${session.device}`}
                    onClick={() => {
                      setActiveSessions((current) =>
                        current.filter((item) => item.id !== session.id),
                      );
                      toast.show({ title: `Signed out ${session.device}`, tone: 'info' });
                    }}
                  >
                    Sign out
                  </Button>
                )
              }
            >
              {session.device}
            </ListItem>
          ))}
        </List>
      </Card>

      <Card as="section" aria-labelledby="danger-heading" className={styles.dangerZone}>
        <CardHeader
          title={<span id="danger-heading">Delete account</span>}
          headingLevel={2}
          description="This removes your profile, files and history for good."
        />
        <CardFooter justify="end">
          <AlertDialog
            title="Delete your account?"
            description="You’ll lose access straight away and we can’t restore it."
            confirmLabel="Delete account"
            tone="danger"
            trigger={
              <Button variant="danger" startIcon={<TrashIcon />}>
                Delete account
              </Button>
            }
            onConfirm={() => {
              toast.error('Account deletion is disabled in this demo');
              setDeleteText('');
            }}
          >
            <FormField label='Type "delete" to confirm'>
              <Input
                value={deleteText}
                onChange={(event) => {
                  setDeleteText(event.target.value);
                }}
              />
            </FormField>
          </AlertDialog>
        </CardFooter>
      </Card>
    </VStack>
  );
}

function BillingPanel() {
  const toast = useToast();
  const [plan, setPlan] = useState('team');
  return (
    <VStack gap="6" align="stretch">
      <Card as="section" aria-labelledby="plan-heading">
        <CardHeader
          title={<span id="plan-heading">Plan</span>}
          headingLevel={2}
          description="Billed monthly. Change any time."
        />
        <CardBody>
          <RadioGroup
            label="Plan"
            hideLabel
            variant="cards"
            value={plan}
            onValueChange={(value) => {
              setPlan(value);
              toast.success(`Switched to the ${value} plan`, {
                action: {
                  label: 'Undo',
                  onClick: () => {
                    setPlan(plan);
                  },
                },
              });
            }}
          >
            <Radio value="starter" description="Up to 3 members" aside="Free">
              Starter
            </Radio>
            <Radio value="team" description="Up to 25 members, SSO" aside="€12 / member">
              Team
            </Radio>
            <Radio value="business" description="Unlimited members, audit log" aside="€24 / member">
              Business
            </Radio>
          </RadioGroup>
        </CardBody>
        <CardBody>
          <Progress
            label="Seats used"
            value={8}
            max={25}
            showValue
            formatValue={(value, percent) =>
              `${String(value)} of 25 (${String(Math.round(percent))}%)`
            }
          />
        </CardBody>
      </Card>

      <Card as="section" aria-labelledby="invoices-heading">
        <CardHeader title={<span id="invoices-heading">Invoices</span>} headingLevel={2} />
        <Table caption="Invoices" captionHidden density="compact">
          <TableHead>
            <TableRow>
              <TableHeaderCell>Invoice</TableHeaderCell>
              <TableHeaderCell>Date</TableHeaderCell>
              <TableHeaderCell numeric>Amount</TableHeaderCell>
              <TableHeaderCell align="end">Download</TableHeaderCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {invoices.map((invoice) => (
              <TableRow key={invoice.id}>
                <TableHeaderCell>{invoice.id}</TableHeaderCell>
                <TableCell>{invoice.date}</TableCell>
                <TableCell numeric>{invoice.amount}</TableCell>
                <TableCell align="end">
                  <Link href={`#${invoice.id}`}>
                    PDF<VisuallyHidden>, {invoice.id}</VisuallyHidden>
                  </Link>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
    </VStack>
  );
}

function Settings() {
  return (
    <VStack gap="6" align="stretch">
      <HStack gap="3" align="center">
        <LockIcon aria-hidden="true" />
        <Heading level={1} size="3xl">
          Settings
        </Heading>
      </HStack>
      <Tabs defaultValue="profile" orientation="vertical" variant="pills">
        <TabList aria-label="Settings sections">
          <Tab value="profile">Profile</Tab>
          <Tab value="notifications">Notifications</Tab>
          <Tab value="security">Security</Tab>
          <Tab value="billing">Billing</Tab>
        </TabList>
        <TabPanel value="profile">
          <ProfilePanel />
        </TabPanel>
        <TabPanel value="notifications">
          <NotificationsPanel />
        </TabPanel>
        <TabPanel value="security">
          <SecurityPanel />
        </TabPanel>
        <TabPanel value="billing">
          <BillingPanel />
        </TabPanel>
      </Tabs>
    </VStack>
  );
}

const meta = {
  title: 'Examples/Settings page',
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'Account settings built only from Nexus UI: vertical Tabs; a profile form with FileUpload, Select and ColorPicker; notification Switches, RadioGroup, CheckboxGroup and TimePickers; security with PasswordInput strength, a two-factor Modal with PinInput, signed-in sessions and a destructive AlertDialog; and billing with plan cards, a usage meter and invoices.',
      },
    },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const SettingsPage: Story = {
  name: 'Settings page',
  render: () => (
    <ToastProvider>
      <Banner tone="info" persistKey="settings-demo">
        This is a demo: nothing you change here is saved.
      </Banner>
      <div className={styles.page}>
        <Container size="xl">
          <Settings />
        </Container>
      </div>
    </ToastProvider>
  ),
};
