import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { componentDocs } from '../../docs/componentDocs';
import {
  ChartIcon,
  FolderIcon,
  HomeIcon,
  InboxIcon,
  MenuIcon,
  SettingsIcon,
  UsersIcon,
} from '../../icons';
import { Avatar } from '../Avatar';
import { Drawer } from '../Drawer';
import { IconButton } from '../IconButton';
import { HStack } from '../Stack';
import { Text } from '../Typography';
import { Sidebar, SidebarGroup, SidebarItem, SidebarSection } from './Sidebar';

const meta = {
  title: 'Navigation/Sidebar',
  component: Sidebar,
  subcomponents: { SidebarSection, SidebarItem, SidebarGroup },
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component: componentDocs({
          summary:
            'Vertical navigation for apps with many sections: titled sections, nested groups and counts. Collapses to an icon rail that shows names in tooltips.',
          whenToUse: [
            'Apps with more top-level sections than fit in a Navbar, or with a second level.',
            'Workspaces where people switch sections often and want navigation always visible.',
          ],
          whenNotToUse: [
            'Marketing sites with a few pages: use Navbar.',
            'Small screens: put the sidebar content in a Drawer opened from a menu button (see the Mobile story).',
          ],
          keyboard: [
            ['Tab', 'Move through links, group buttons and the collapse button'],
            ['Enter', 'Follow a link'],
            [
              'Enter / Space (group)',
              'Show or hide its links; in the rail, expand the sidebar first',
            ],
          ],
          accessibility: [
            'A `nav` landmark; name it with `aria-label` (default “Sidebar”) when the page has other navigation.',
            'Section titles label their lists; groups are disclosure buttons with `aria-expanded`.',
            'The current link has `aria-current="page"`, shown by weight, an accent bar and a raised background.',
            'In the rail, labels stay in the DOM for screen readers and appear as tooltips on hover and focus.',
            'Counts are read after the link text (for example “Inbox 12”); add words when a number alone is unclear.',
          ],
        }),
      },
    },
  },
  args: { children: null },
} satisfies Meta<typeof Sidebar>;

export default meta;
type Story = StoryObj<typeof meta>;

function Content() {
  return (
    <>
      <SidebarSection title="Workspace">
        <SidebarItem href="#home" icon={<HomeIcon />} current>
          Home
        </SidebarItem>
        <SidebarItem href="#inbox" icon={<InboxIcon />} badge={12}>
          Inbox
        </SidebarItem>
        <SidebarGroup label="Projects" icon={<FolderIcon />} defaultOpen>
          <SidebarItem href="#website">Website redesign</SidebarItem>
          <SidebarItem href="#app">Mobile app</SidebarItem>
          <SidebarItem href="#brand">Brand refresh</SidebarItem>
        </SidebarGroup>
        <SidebarItem href="#reports" icon={<ChartIcon />}>
          Reports
        </SidebarItem>
      </SidebarSection>
      <SidebarSection title="Admin">
        <SidebarItem href="#members" icon={<UsersIcon />}>
          Members
        </SidebarItem>
        <SidebarItem href="#settings" icon={<SettingsIcon />}>
          Settings
        </SidebarItem>
      </SidebarSection>
    </>
  );
}

const header = (
  <HStack gap="2">
    <Text as="span" weight="bold">
      ◆
    </Text>
    <Text as="span" weight="semibold" truncate>
      Acme Inc.
    </Text>
  </HStack>
);

const footer = (
  <HStack gap="2" align="center">
    <Avatar name="Ana Lima" size="sm" status="online" decorative />
    <Text as="span" size="sm" truncate>
      Signed in as Ana Lima
    </Text>
  </HStack>
);

export const Default: Story = {
  render: () => (
    <div style={{ blockSize: '36rem', display: 'flex' }}>
      <Sidebar header={header} footer={footer} collapsible>
        <Content />
      </Sidebar>
    </div>
  ),
};

export const Collapsed: Story = {
  render: () => (
    <div style={{ blockSize: '36rem', display: 'flex' }}>
      <Sidebar header={<Text weight="bold">◆</Text>} defaultCollapsed collapsible>
        <Content />
      </Sidebar>
    </div>
  ),
};

function MobileExample() {
  const [open, setOpen] = useState(false);
  return (
    <div style={{ padding: '1rem' }}>
      <IconButton
        label="Open navigation"
        icon={<MenuIcon />}
        variant="secondary"
        onClick={() => setOpen(true)}
      />
      <Drawer open={open} onOpenChange={setOpen} placement="start" size="sm" title="Navigation">
        <Sidebar style={{ inlineSize: '100%', borderInlineEnd: 'none', background: 'none' }}>
          <Content />
        </Sidebar>
      </Drawer>
    </div>
  );
}

export const Mobile: Story = {
  render: () => <MobileExample />,
};

export const RightToLeft: Story = {
  render: () => (
    <div dir="rtl" style={{ blockSize: '30rem', display: 'flex' }}>
      <Sidebar collapsible labels={{ collapse: 'طي الشريط', expand: 'توسيع الشريط' }}>
        <SidebarSection title="مساحة العمل">
          <SidebarItem href="#a" icon={<HomeIcon />} current>
            الرئيسية
          </SidebarItem>
          <SidebarItem href="#b" icon={<InboxIcon />} badge={3}>
            البريد
          </SidebarItem>
        </SidebarSection>
      </Sidebar>
    </div>
  ),
};
