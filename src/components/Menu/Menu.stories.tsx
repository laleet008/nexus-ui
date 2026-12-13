import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import {
  CopyIcon,
  EditIcon,
  ExternalLinkIcon,
  LogOutIcon,
  MailIcon,
  SettingsIcon,
  TrashIcon,
  UserIcon,
} from '../../icons';
import { HStack, VStack } from '../Stack';
import { Text } from '../Typography';
import {
  Menu,
  MenuCheckboxItem,
  MenuContent,
  MenuGroup,
  MenuItem,
  MenuRadioGroup,
  MenuRadioItem,
  MenuSeparator,
  MenuSub,
  MenuSubContent,
  MenuSubTrigger,
  MenuTrigger,
} from './Menu';
import { componentDocs } from '../../docs/componentDocs';

const meta = {
  title: 'Overlays/Menu',
  component: Menu,
  subcomponents: {
    MenuTrigger,
    MenuContent,
    MenuItem,
    MenuCheckboxItem,
    MenuRadioGroup,
    MenuRadioItem,
    MenuGroup,
    MenuSeparator,
    MenuSub,
    MenuSubTrigger,
    MenuSubContent,
  },
  parameters: {
    docs: {
      description: {
        component: componentDocs({
          summary:
            'A list of actions or options that opens from a button, following the WAI-ARIA menu button pattern. Supports groups, checkable items, radio groups and nested submenus.',
          whenToUse: [
            'Secondary actions for an object, such as Rename, Duplicate and Delete on a row.',
            'View options that toggle instantly, using checkbox and radio items.',
          ],
          whenNotToUse: [
            'Choosing a form value: use Select or Combobox.',
            'Site navigation links: use Navbar or Sidebar.',
            'Rich content or form fields: use Popover.',
          ],
          keyboard: [
            ['Enter / Space / ↓ (trigger)', 'Open and focus the first item'],
            ['↑ (trigger)', 'Open and focus the last item'],
            ['↓ / ↑', 'Move between items, wrapping at the ends'],
            ['Home / End', 'First or last item'],
            ['Enter / Space', 'Run the item, toggle a checkbox item or pick a radio item'],
            ['→ (← in RTL)', 'Open a submenu and focus its first item'],
            ['← (→ in RTL)', 'Close a submenu and return to its trigger'],
            ['Escape', 'Close the current menu and return focus'],
            ['Tab', 'Close every menu and move on'],
            ['Letters', 'Jump to the next item starting with the typed text'],
          ],
          accessibility: [
            'The trigger has `aria-haspopup="menu"`, `aria-expanded` and `aria-controls`; the menu is named by the trigger.',
            'Items use `menuitem`, `menuitemcheckbox` and `menuitemradio` with `aria-checked`; disabled items stay focusable with `aria-disabled` so they can be discovered.',
            'Groups and radio groups are `role="group"` named by their visible label.',
            'Shortcut hints are shown for reference only: register the shortcuts themselves elsewhere.',
            'Destructive items are marked with colour and their label; do not rely on colour alone.',
          ],
        }),
      },
    },
  },
  args: { children: null },
} satisfies Meta<typeof Menu>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <Menu>
      <MenuTrigger variant="secondary">Actions</MenuTrigger>
      <MenuContent>
        <MenuItem icon={<EditIcon />} shortcut={['F2']}>
          Rename
        </MenuItem>
        <MenuItem icon={<CopyIcon />} shortcut={['Ctrl', 'D']}>
          Duplicate
        </MenuItem>
        <MenuItem icon={<ExternalLinkIcon />}>Open in new tab</MenuItem>
        <MenuSeparator />
        <MenuItem icon={<TrashIcon />} destructive shortcut={['Del']}>
          Delete
        </MenuItem>
      </MenuContent>
    </Menu>
  ),
};

export const GroupsAndDisabled: Story = {
  render: () => (
    <Menu>
      <MenuTrigger startIcon={<UserIcon />}>Account</MenuTrigger>
      <MenuContent>
        <MenuGroup label="Signed in as ana@example.com">
          <MenuItem icon={<UserIcon />}>Profile</MenuItem>
          <MenuItem icon={<SettingsIcon />}>Settings</MenuItem>
          <MenuItem disabled>Billing (owners only)</MenuItem>
        </MenuGroup>
        <MenuSeparator />
        <MenuItem icon={<LogOutIcon />}>Sign out</MenuItem>
      </MenuContent>
    </Menu>
  ),
};

function CheckableExample() {
  const [grid, setGrid] = useState(true);
  const [rulers, setRulers] = useState(false);
  const [density, setDensity] = useState('comfortable');
  return (
    <VStack gap="3" align="start">
      <Menu>
        <MenuTrigger variant="secondary">View</MenuTrigger>
        <MenuContent>
          <MenuCheckboxItem checked={grid} onCheckedChange={setGrid} shortcut={['Ctrl', "'"]}>
            Show grid
          </MenuCheckboxItem>
          <MenuCheckboxItem checked={rulers} onCheckedChange={setRulers}>
            Show rulers
          </MenuCheckboxItem>
          <MenuSeparator />
          <MenuRadioGroup label="Density" value={density} onValueChange={setDensity}>
            <MenuRadioItem value="compact">Compact</MenuRadioItem>
            <MenuRadioItem value="comfortable">Comfortable</MenuRadioItem>
            <MenuRadioItem value="spacious">Spacious</MenuRadioItem>
          </MenuRadioGroup>
        </MenuContent>
      </Menu>
      <Text size="sm" tone="muted">
        Grid {grid ? 'on' : 'off'}, rulers {rulers ? 'on' : 'off'}, {density} density.
      </Text>
    </VStack>
  );
}

export const CheckableItems: Story = {
  render: () => <CheckableExample />,
};

export const Submenus: Story = {
  render: () => (
    <Menu>
      <MenuTrigger variant="secondary">File</MenuTrigger>
      <MenuContent>
        <MenuItem shortcut={['Ctrl', 'N']}>New file</MenuItem>
        <MenuItem shortcut={['Ctrl', 'O']}>Open…</MenuItem>
        <MenuSub>
          <MenuSubTrigger>Open recent</MenuSubTrigger>
          <MenuSubContent>
            <MenuItem>quarterly-report.xlsx</MenuItem>
            <MenuItem>roadmap.md</MenuItem>
            <MenuSub>
              <MenuSubTrigger>More</MenuSubTrigger>
              <MenuSubContent>
                <MenuItem>notes-2026-11.txt</MenuItem>
                <MenuItem>budget-draft.csv</MenuItem>
              </MenuSubContent>
            </MenuSub>
          </MenuSubContent>
        </MenuSub>
        <MenuSub>
          <MenuSubTrigger icon={<MailIcon />}>Share</MenuSubTrigger>
          <MenuSubContent>
            <MenuItem icon={<CopyIcon />}>Copy link</MenuItem>
            <MenuItem icon={<MailIcon />}>Email</MenuItem>
          </MenuSubContent>
        </MenuSub>
        <MenuSeparator />
        <MenuItem disabled>Close (nothing open)</MenuItem>
      </MenuContent>
    </Menu>
  ),
};

function KeepOpenExample() {
  const [count, setCount] = useState(0);
  return (
    <Menu>
      <MenuTrigger variant="secondary">Counter: {count}</MenuTrigger>
      <MenuContent>
        <MenuItem
          onSelect={(event) => {
            event.preventDefault();
            setCount((value) => value + 1);
          }}
        >
          Add one (stays open)
        </MenuItem>
        <MenuItem onSelect={() => setCount(0)}>Reset</MenuItem>
      </MenuContent>
    </Menu>
  );
}

export const KeepOpenOnSelect: Story = {
  render: () => <KeepOpenExample />,
};

function ControlledExample() {
  const [open, setOpen] = useState(false);
  const [last, setLast] = useState('nothing yet');
  return (
    <VStack gap="3" align="start">
      <Menu open={open} onOpenChange={setOpen} placement="bottom-end">
        <MenuTrigger>Sort by</MenuTrigger>
        <MenuContent>
          {['Name', 'Date modified', 'Size'].map((label) => (
            <MenuItem key={label} onSelect={() => setLast(label)}>
              {label}
            </MenuItem>
          ))}
        </MenuContent>
      </Menu>
      <Text size="sm" tone="muted">
        Open: {String(open)}. Last choice: {last}.
      </Text>
    </VStack>
  );
}

export const Controlled: Story = {
  render: () => <ControlledExample />,
};

export const RightToLeft: Story = {
  render: () => (
    <div dir="rtl">
      <HStack gap="3">
        <Menu>
          <MenuTrigger variant="secondary">إجراءات</MenuTrigger>
          <MenuContent>
            <MenuItem icon={<EditIcon />}>إعادة تسمية</MenuItem>
            <MenuSub>
              <MenuSubTrigger>مشاركة</MenuSubTrigger>
              <MenuSubContent>
                <MenuItem>نسخ الرابط</MenuItem>
                <MenuItem>بريد إلكتروني</MenuItem>
              </MenuSubContent>
            </MenuSub>
            <MenuSeparator />
            <MenuItem destructive icon={<TrashIcon />}>
              حذف
            </MenuItem>
          </MenuContent>
        </Menu>
      </HStack>
    </div>
  ),
};
