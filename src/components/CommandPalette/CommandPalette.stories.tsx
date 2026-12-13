import type { Meta, StoryObj } from '@storybook/react-vite';
import { useEffect, useMemo, useState } from 'react';
import { componentDocs } from '../../docs/componentDocs';
import {
  BellIcon,
  ChartIcon,
  FolderIcon,
  HomeIcon,
  LogOutIcon,
  MoonIcon,
  PlusIcon,
  SearchIcon,
  SettingsIcon,
  UsersIcon,
} from '../../icons';
import { Button } from '../Button';
import { Kbd } from '../Kbd';
import { HStack, VStack } from '../Stack';
import { Text } from '../Typography';
import { CommandPalette, type CommandItem } from './CommandPalette';

const meta = {
  title: 'Overlays/CommandPalette',
  component: CommandPalette,
  parameters: {
    docs: {
      description: {
        component: componentDocs({
          summary:
            'A searchable list of every command in the app, opened with ⌘K / Ctrl+K. Fuzzy search matches labels and keywords and highlights the matched letters.',
          whenToUse: [
            'Apps with many actions or pages, so experienced people can jump anywhere by typing.',
            'Search over records loaded from a server, using `filter={null}` and `onQueryChange`.',
          ],
          whenNotToUse: [
            'As the only route to a command: keep visible navigation and buttons too.',
            'Choosing a value for a form field: use Combobox.',
          ],
          keyboard: [
            ['⌘K / Ctrl+K', 'Open or close the palette (configurable with `hotkey`)'],
            ['↓ / ↑', 'Move through results, wrapping at the ends and skipping disabled commands'],
            ['Page Down / Page Up', 'Move ten results'],
            ['Enter', 'Run the active command'],
            ['Escape', 'Clear the search, then close'],
          ],
          accessibility: [
            'A modal dialog whose search field is a `combobox` controlling an always-visible `listbox`; the active result is conveyed with `aria-activedescendant` so focus never leaves the field.',
            'Options are named by their label only and described by their description; groups are named by their heading.',
            'A polite status reports the number of results, the empty state or loading.',
            'Shortcut hints are hidden from screen readers to keep option names short. The hotkey itself is announced nowhere, so mention it in visible UI, as the trigger button below does.',
          ],
        }),
      },
    },
  },
  args: { items: [] },
} satisfies Meta<typeof CommandPalette>;

export default meta;
type Story = StoryObj<typeof meta>;

function useAppCommands(onRun: (label: string) => void): CommandItem[] {
  const [dark, setDark] = useState(false);
  return useMemo(() => {
    const command = (item: Omit<CommandItem, 'onSelect'>): CommandItem => ({
      ...item,
      onSelect: () => {
        onRun(item.label);
      },
    });
    return [
      command({
        id: 'home',
        label: 'Go to dashboard',
        group: 'Navigation',
        icon: <HomeIcon />,
        shortcut: ['g', 'd'],
      }),
      command({
        id: 'projects',
        label: 'Go to projects',
        group: 'Navigation',
        icon: <FolderIcon />,
        shortcut: ['g', 'p'],
      }),
      command({
        id: 'reports',
        label: 'Go to reports',
        group: 'Navigation',
        icon: <ChartIcon />,
        keywords: ['analytics', 'metrics'],
      }),
      command({
        id: 'new-project',
        label: 'Create project',
        group: 'Actions',
        icon: <PlusIcon />,
        shortcut: ['mod', 'shift', 'n'],
      }),
      command({
        id: 'invite',
        label: 'Invite teammates',
        description: 'Send email invitations to your workspace',
        group: 'Actions',
        icon: <UsersIcon />,
        keywords: ['team', 'members'],
      }),
      command({
        id: 'export',
        label: 'Export data',
        description: 'Only workspace owners can export',
        group: 'Actions',
        disabled: true,
      }),
      {
        id: 'theme',
        label: dark ? 'Switch to light theme' : 'Switch to dark theme',
        group: 'Preferences',
        icon: <MoonIcon />,
        keywords: ['appearance', 'mode'],
        keepOpen: true,
        onSelect: () => {
          setDark((value) => !value);
          onRun('Toggle theme');
        },
      },
      command({
        id: 'notifications',
        label: 'Notification settings',
        group: 'Preferences',
        icon: <BellIcon />,
      }),
      command({
        id: 'settings',
        label: 'Workspace settings',
        group: 'Preferences',
        icon: <SettingsIcon />,
        shortcut: ['mod', ','],
      }),
      command({ id: 'sign-out', label: 'Sign out', group: 'Account', icon: <LogOutIcon /> }),
    ];
  }, [dark, onRun]);
}

function DefaultExample() {
  const [open, setOpen] = useState(false);
  const [last, setLast] = useState('nothing yet');
  const items = useAppCommands(setLast);
  return (
    <VStack gap="3" align="start">
      <Button variant="secondary" startIcon={<SearchIcon />} onClick={() => setOpen(true)}>
        Search commands <Kbd keys={['mod', 'k']} size="sm" />
      </Button>
      <Text size="sm" tone="muted">
        Last command: {last}.
      </Text>
      <CommandPalette items={items} open={open} onOpenChange={setOpen} />
    </VStack>
  );
}

export const Default: Story = {
  render: () => <DefaultExample />,
};

const documents = [
  'Quarterly planning 2027',
  'Design review notes',
  'Hiring plan',
  'Incident report: checkout outage',
  'Brand guidelines',
  'Onboarding checklist',
  'Pricing experiment results',
  'Customer interview: Lumen Co',
];

function ServerExample() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    // Stands in for a network request.
    const timer = window.setTimeout(() => {
      const needle = query.toLowerCase();
      setResults(documents.filter((title) => title.toLowerCase().includes(needle)));
      setLoading(false);
    }, 400);
    return () => {
      window.clearTimeout(timer);
    };
  }, [query]);

  return (
    <HStack gap="3">
      <Button variant="secondary" startIcon={<SearchIcon />} onClick={() => setOpen(true)}>
        Search documents
      </Button>
      <CommandPalette
        open={open}
        onOpenChange={setOpen}
        hotkey="mod+shift+f"
        title="Search documents"
        placeholder="Search by title…"
        query={query}
        onQueryChange={setQuery}
        filter={null}
        loading={loading}
        loadingMessage="Searching…"
        emptyMessage={query ? `No documents match “${query}”` : 'Type to search all documents'}
        items={results.map((title) => ({
          id: title,
          label: title,
          icon: <FolderIcon />,
          onSelect: () => undefined,
        }))}
      />
    </HStack>
  );
}

export const ServerResults: Story = {
  render: () => <ServerExample />,
};

export const OpenWithEmptyState: Story = {
  args: {
    defaultOpen: true,
    hotkey: false,
    emptyMessage: 'No commands yet. Install an extension to add some.',
    items: [],
  },
};
