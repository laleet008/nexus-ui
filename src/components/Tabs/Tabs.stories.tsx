import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { componentDocs } from '../../docs/componentDocs';
import { BellIcon, CreditCardIcon, LockIcon, UserIcon } from '../../icons';
import { Badge } from '../Badge';
import { FormField } from '../FormField';
import { Input } from '../Input';
import { Switch } from '../Switch';
import { VStack } from '../Stack';
import { Text } from '../Typography';
import { Tab, TabList, TabPanel, Tabs } from './Tabs';

const meta = {
  title: 'Navigation/Tabs',
  component: Tabs,
  subcomponents: { TabList, Tab, TabPanel },
  parameters: {
    docs: {
      description: {
        component: componentDocs({
          summary:
            'Switches between related panels of content in the same place, following the WAI-ARIA tabs pattern. Line, enclosed and pill styles; horizontal or vertical.',
          whenToUse: [
            'Peer sections of one object or page, such as Profile / Security / Billing.',
            'Content people compare less often than they switch between.',
          ],
          whenNotToUse: [
            'Steps that must happen in order: use Stepper.',
            'Navigating between pages with their own URLs: use links (Navbar, Sidebar).',
            'Sections people often want open together: use Accordion.',
          ],
          keyboard: [
            ['Tab', 'Move into the tab list (to the selected tab), then to the panel'],
            ['← / → (↑ / ↓ when vertical)', 'Move between tabs, wrapping; mirrored in RTL'],
            ['Home / End', 'First or last tab'],
            ['Enter / Space', 'Select the focused tab (manual activation)'],
          ],
          accessibility: [
            'Only the selected tab is in the tab order; arrow keys move between tabs and skip disabled ones.',
            'Each tab controls its panel (`aria-controls`) and each panel is labelled by its tab.',
            'Panels are focusable so text-only content can be reached and scrolled from the keyboard.',
            'Use `activation="manual"` when showing a panel is slow, so arrowing does not trigger work.',
            'Name the tab list with `aria-label` when there is no visible heading for it.',
          ],
        }),
      },
    },
  },
  args: { children: null },
} satisfies Meta<typeof Tabs>;

export default meta;
type Story = StoryObj<typeof meta>;

function AccountPanels() {
  return (
    <>
      <TabPanel value="profile">
        <VStack gap="3" align="stretch" style={{ maxInlineSize: '24rem' }}>
          <FormField label="Display name">
            <Input defaultValue="Ana Lima" />
          </FormField>
          <FormField label="Email">
            <Input type="email" defaultValue="ana@example.com" />
          </FormField>
        </VStack>
      </TabPanel>
      <TabPanel value="security">
        <VStack gap="3" align="start">
          <Switch defaultChecked>Two-factor authentication</Switch>
          <Text size="sm" tone="muted">
            Last password change 3 months ago.
          </Text>
        </VStack>
      </TabPanel>
      <TabPanel value="notifications">
        <VStack gap="2" align="start">
          <Switch defaultChecked>Product updates</Switch>
          <Switch>Weekly summary</Switch>
        </VStack>
      </TabPanel>
      <TabPanel value="billing">
        <Text>Billing is managed by your workspace owner.</Text>
      </TabPanel>
    </>
  );
}

function AccountTabs(props: Omit<Parameters<typeof Tabs>[0], 'children'>) {
  return (
    <Tabs defaultValue="profile" {...props}>
      <TabList aria-label="Account settings">
        <Tab value="profile" icon={<UserIcon />}>
          Profile
        </Tab>
        <Tab value="security" icon={<LockIcon />}>
          Security
        </Tab>
        <Tab
          value="notifications"
          icon={<BellIcon />}
          badge={<Badge count={3} tone="accent" size="sm" label="3 unread" />}
        >
          Notifications
        </Tab>
        <Tab value="billing" icon={<CreditCardIcon />} disabled>
          Billing
        </Tab>
      </TabList>
      <AccountPanels />
    </Tabs>
  );
}

export const Line: Story = {
  render: () => <AccountTabs />,
};

export const Enclosed: Story = {
  render: () => <AccountTabs variant="enclosed" />,
};

export const Pills: Story = {
  render: () => <AccountTabs variant="pills" />,
};

export const Vertical: Story = {
  render: () => (
    <VStack gap="8" align="stretch">
      <AccountTabs orientation="vertical" />
      <AccountTabs orientation="vertical" variant="pills" />
    </VStack>
  ),
};

export const Sizes: Story = {
  render: () => (
    <VStack gap="6" align="stretch">
      {(['sm', 'md', 'lg'] as const).map((size) => (
        <Tabs key={size} defaultValue="day" size={size} variant="pills">
          <TabList aria-label={`Range (${size})`}>
            <Tab value="day">Day</Tab>
            <Tab value="week">Week</Tab>
            <Tab value="month">Month</Tab>
          </TabList>
        </Tabs>
      ))}
    </VStack>
  ),
};

export const Fitted: Story = {
  render: () => (
    <div style={{ maxInlineSize: '28rem' }}>
      <Tabs defaultValue="sign-in" fitted variant="pills">
        <TabList aria-label="Account access">
          <Tab value="sign-in">Sign in</Tab>
          <Tab value="register">Create account</Tab>
        </TabList>
        <TabPanel value="sign-in">Sign-in form</TabPanel>
        <TabPanel value="register">Registration form</TabPanel>
      </Tabs>
    </div>
  ),
};

export const ManualActivation: Story = {
  render: () => <AccountTabs activation="manual" />,
};

function ControlledExample() {
  const [value, setValue] = useState('security');
  return (
    <VStack gap="3" align="stretch">
      <Text size="sm" tone="muted">
        Selected: {value}
      </Text>
      <AccountTabs value={value} onValueChange={setValue} />
    </VStack>
  );
}

export const Controlled: Story = {
  render: () => <ControlledExample />,
};

export const Overflowing: Story = {
  render: () => (
    <div style={{ maxInlineSize: '22rem' }}>
      <Tabs defaultValue="m6">
        <TabList aria-label="Months">
          {['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August'].map(
            (month, index) => (
              <Tab key={month} value={`m${String(index)}`}>
                {month}
              </Tab>
            ),
          )}
        </TabList>
      </Tabs>
    </div>
  ),
};

export const RightToLeft: Story = {
  render: () => (
    <div dir="rtl">
      <Tabs defaultValue="a">
        <TabList aria-label="الإعدادات">
          <Tab value="a">الملف الشخصي</Tab>
          <Tab value="b">الأمان</Tab>
          <Tab value="c">الإشعارات</Tab>
        </TabList>
        <TabPanel value="a">المحتوى الأول</TabPanel>
        <TabPanel value="b">المحتوى الثاني</TabPanel>
        <TabPanel value="c">المحتوى الثالث</TabPanel>
      </Tabs>
    </div>
  ),
};
