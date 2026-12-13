import type { Meta, StoryObj } from '@storybook/react-vite';
import { componentDocs } from '../../docs/componentDocs';
import { BellIcon, SearchIcon } from '../../icons';
import { Button } from '../Button';
import { IconButton } from '../IconButton';
import { Text } from '../Typography';
import { Navbar, NavbarDropdown, NavbarLink } from './Navbar';

function componentDocsText() {
  return componentDocs({
    summary:
      'The top bar of an app or website: brand, primary links, optional dropdowns of links and actions. Below a breakpoint, links collapse behind a Menu button.',
    whenToUse: ['Primary navigation between a handful of top-level sections (up to about seven).'],
    whenNotToUse: [
      'Deep or numerous sections: use Sidebar.',
      'Actions such as “New project”: put buttons in `actions`, not links.',
    ],
    keyboard: [
      ['Tab', 'Move through links, dropdown buttons and actions'],
      ['Enter / Space (dropdown or Menu button)', 'Show or hide its links'],
      ['↓ (dropdown button)', 'Open and move to the first link'],
      ['Escape', 'Close the open dropdown or small-screen panel and return to its button'],
    ],
    accessibility: [
      'Renders a `header` (banner) with a `nav` landmark named “Main” (`navLabel`).',
      'Dropdowns and the small-screen Menu button follow the WAI-ARIA disclosure navigation pattern: buttons with `aria-expanded` and `aria-controls`, not `role="menu"`, so links behave like links.',
      'The current page link has `aria-current="page"`; a dropdown containing it can be marked with `current`.',
      'Dropdowns close when focus leaves them, on Escape and on outside presses.',
    ],
  });
}

const meta = {
  title: 'Navigation/Navbar',
  component: Navbar,
  subcomponents: { NavbarLink, NavbarDropdown },
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component: componentDocsText(),
      },
    },
  },
  args: { children: null },
} satisfies Meta<typeof Navbar>;

export default meta;
type Story = StoryObj<typeof meta>;

const brand = (
  <a href="#home" style={{ color: 'inherit', textDecoration: 'none' }}>
    <Text as="span" weight="bold">
      ◆ Nexus
    </Text>
  </a>
);

const actions = (
  <>
    <IconButton label="Search" variant="ghost" icon={<SearchIcon />} />
    <IconButton label="Notifications" variant="ghost" icon={<BellIcon />} />
    <Button size="sm" variant="primary">
      New project
    </Button>
  </>
);

const links = (
  <>
    <NavbarLink href="#dashboard" current>
      Dashboard
    </NavbarLink>
    <NavbarLink href="#projects">Projects</NavbarLink>
    <NavbarLink href="#team">Team</NavbarLink>
    <NavbarDropdown label="Resources">
      <NavbarLink href="#docs">Documentation</NavbarLink>
      <NavbarLink href="#changelog">Changelog</NavbarLink>
      <NavbarLink href="#status">System status</NavbarLink>
    </NavbarDropdown>
  </>
);

export const Default: Story = {
  render: () => (
    <Navbar brand={brand} actions={actions}>
      {links}
    </Navbar>
  ),
};

export const CollapsedOnSmallScreens: Story = {
  parameters: { viewport: { defaultViewport: 'mobile1' } },
  render: () => (
    <Navbar brand={brand} actions={actions} collapseBelow="200rem">
      {links}
    </Navbar>
  ),
};

export const DropdownWithCurrentPage: Story = {
  render: () => (
    <Navbar brand={brand}>
      <NavbarLink href="#overview">Overview</NavbarLink>
      <NavbarDropdown label="Settings" current>
        <NavbarLink href="#profile">Profile</NavbarLink>
        <NavbarLink href="#billing" current>
          Billing
        </NavbarLink>
      </NavbarDropdown>
    </Navbar>
  ),
};

export const StickyOverContent: Story = {
  render: () => (
    <div style={{ blockSize: '18rem', overflow: 'auto' }}>
      <Navbar brand={brand} actions={actions} sticky>
        {links}
      </Navbar>
      <div style={{ padding: '1.5rem', blockSize: '60rem' }}>
        <Text>Scroll this area: the bar stays at the top.</Text>
      </div>
    </div>
  ),
};

export const Transparent: Story = {
  render: () => (
    <div style={{ background: 'var(--nx-color-surface-sunken)' }}>
      <Navbar brand={brand} variant="transparent">
        {links}
      </Navbar>
    </div>
  ),
};

export const RightToLeft: Story = {
  render: () => (
    <div dir="rtl">
      <Navbar brand={brand} navLabel="الرئيسية" menuLabel="القائمة">
        <NavbarLink href="#a" current>
          لوحة التحكم
        </NavbarLink>
        <NavbarLink href="#b">المشاريع</NavbarLink>
        <NavbarDropdown label="الموارد">
          <NavbarLink href="#c">التوثيق</NavbarLink>
        </NavbarDropdown>
      </Navbar>
    </div>
  ),
};
