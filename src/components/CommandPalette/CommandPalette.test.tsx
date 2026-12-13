import { act, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { expectNoA11yViolations } from '../../test/axe';
import {
  CommandPalette,
  defaultCommandFilter,
  matchesHotkey,
  type CommandItem,
} from './CommandPalette';

function makeItems(overrides: Partial<Record<string, Partial<CommandItem>>> = {}): CommandItem[] {
  const base: CommandItem[] = [
    {
      id: 'new',
      label: 'New project',
      group: 'Projects',
      shortcut: ['mod', 'n'],
      onSelect: vi.fn(),
    },
    { id: 'open', label: 'Open project', group: 'Projects', onSelect: vi.fn() },
    {
      id: 'archive',
      label: 'Archive project',
      group: 'Projects',
      disabled: true,
      onSelect: vi.fn(),
    },
    {
      id: 'theme',
      label: 'Toggle dark mode',
      group: 'Preferences',
      keywords: ['theme', 'appearance'],
      keepOpen: true,
      onSelect: vi.fn(),
    },
    {
      id: 'settings',
      label: 'Settings',
      description: 'Account, billing and notifications',
      group: 'Preferences',
      onSelect: vi.fn(),
    },
  ];
  return base.map((item) => ({ ...item, ...overrides[item.id] }));
}

const input = () => screen.getByRole('combobox', { name: 'Command palette' });
const active = () => {
  const id = input().getAttribute('aria-activedescendant');
  return id ? document.getElementById(id) : null;
};

describe('CommandPalette', () => {
  it('opens with the global shortcut and focuses the search field', async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    render(<CommandPalette items={makeItems()} onOpenChange={onOpenChange} />);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    await user.keyboard('{Control>}k{/Control}');
    expect(screen.getByRole('dialog', { name: 'Command palette' })).toBeInTheDocument();
    expect(input()).toHaveFocus();
    expect(input()).toHaveAttribute('aria-expanded', 'true');
    expect(input()).toHaveAttribute('aria-controls', screen.getByRole('listbox').id);
    expect(onOpenChange).toHaveBeenLastCalledWith(true);
    await user.keyboard('{Control>}k{/Control}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('can turn the shortcut off', async () => {
    const user = userEvent.setup();
    render(<CommandPalette items={makeItems()} hotkey={false} />);
    await user.keyboard('{Control>}k{/Control}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('lists commands in groups with the first enabled one active', () => {
    render(<CommandPalette items={makeItems()} defaultOpen />);
    const projects = screen.getByRole('group', { name: 'Projects' });
    expect(within(projects).getAllByRole('option')).toHaveLength(3);
    expect(screen.getByRole('group', { name: 'Preferences' })).toBeInTheDocument();
    expect(active()).toHaveTextContent('New project');
    expect(active()).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('option', { name: 'Archive project' })).toHaveAttribute(
      'aria-disabled',
      'true',
    );
    expect(screen.getByRole('option', { name: 'Settings' })).toHaveAccessibleDescription(
      'Account, billing and notifications',
    );
    expect(screen.getByRole('status')).toHaveTextContent('5 commands');
  });

  it('moves with the arrow keys, wrapping and skipping disabled commands', async () => {
    const user = userEvent.setup();
    render(<CommandPalette items={makeItems()} defaultOpen />);
    await user.keyboard('{ArrowDown}');
    expect(active()).toHaveTextContent('Open project');
    await user.keyboard('{ArrowDown}');
    expect(active()).toHaveTextContent('Toggle dark mode');
    await user.keyboard('{ArrowUp}');
    expect(active()).toHaveTextContent('Open project');
    await user.keyboard('{ArrowDown}{ArrowDown}{ArrowDown}');
    expect(active()).toHaveTextContent('New project');
    await user.keyboard('{ArrowUp}');
    expect(active()).toHaveTextContent('Settings');
    await user.keyboard('{PageUp}');
    expect(active()).toHaveTextContent('New project');
    await user.keyboard('{PageDown}');
    expect(active()).toHaveTextContent('Settings');
  });

  it('filters fuzzily, highlights matches and ranks the best group first', async () => {
    const user = userEvent.setup();
    render(<CommandPalette items={makeItems()} defaultOpen />);
    await user.keyboard('setn');
    const options = screen.getAllByRole('option');
    expect(options).toHaveLength(1);
    expect(options[0]).toHaveTextContent('Settings');
    expect(options[0]?.querySelectorAll('mark')).toHaveLength(2);
    expect(screen.getByRole('status')).toHaveTextContent('1 command');
    await user.clear(input());
    await user.keyboard('appearance');
    expect(screen.getAllByRole('option').map((option) => option.textContent)).toEqual([
      'Toggle dark mode',
    ]);
    await user.clear(input());
    await user.keyboard('proj');
    expect(active()).toHaveTextContent('New project');
    expect(screen.getAllByRole('group')[0]).toHaveAccessibleName('Projects');
  });

  it('shows an empty state and has no active option without results', async () => {
    const user = userEvent.setup();
    render(<CommandPalette items={makeItems()} defaultOpen emptyMessage="Nothing found" />);
    await user.keyboard('zzzz');
    expect(screen.queryByRole('option')).not.toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('Nothing found');
    expect(input()).not.toHaveAttribute('aria-activedescendant');
    await user.keyboard('{ArrowDown}{PageDown}{Enter}');
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('runs a command with Enter, closes and returns focus', async () => {
    const user = userEvent.setup();
    const items = makeItems();
    render(
      <>
        <button type="button">Before</button>
        <CommandPalette items={items} />
      </>,
    );
    screen.getByRole('button', { name: 'Before' }).focus();
    await user.keyboard('{Control>}k{/Control}');
    await user.keyboard('open{Enter}');
    expect(items[1]?.onSelect).toHaveBeenCalledOnce();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Before' })).toHaveFocus();
  });

  it('keeps the palette open for keepOpen commands and resets the search on reopen', async () => {
    const user = userEvent.setup();
    const items = makeItems();
    render(<CommandPalette items={items} />);
    await user.keyboard('{Control>}k{/Control}dark{Enter}');
    expect(items[3]?.onSelect).toHaveBeenCalledOnce();
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    await user.keyboard('{Control>}k{/Control}{Control>}k{/Control}');
    expect(input()).toHaveValue('');
    expect(active()).toHaveTextContent('New project');
  });

  it('runs commands on click, follows the pointer and ignores disabled ones', async () => {
    const user = userEvent.setup();
    const items = makeItems();
    render(<CommandPalette items={items} defaultOpen />);
    await user.hover(screen.getByRole('option', { name: 'Toggle dark mode' }));
    expect(active()).toHaveTextContent('Toggle dark mode');
    await user.hover(screen.getByRole('option', { name: 'Archive project' }));
    expect(active()).toHaveTextContent('Toggle dark mode');
    await user.click(screen.getByRole('option', { name: 'Archive project' }));
    expect(items[2]?.onSelect).not.toHaveBeenCalled();
    expect(input()).toHaveFocus();
    await user.click(screen.getByRole('option', { name: 'Settings' }));
    expect(items[4]?.onSelect).toHaveBeenCalledOnce();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('clears the search with the first Escape and closes with the second', async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    render(<CommandPalette items={makeItems()} defaultOpen onOpenChange={onOpenChange} />);
    await user.keyboard('set');
    await user.keyboard('{Escape}');
    expect(input()).toHaveValue('');
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    await user.keyboard('{Escape}');
    expect(onOpenChange).toHaveBeenCalledWith(false);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('closes on a backdrop press', async () => {
    const user = userEvent.setup();
    render(<CommandPalette items={makeItems()} defaultOpen />);
    await user.click(document.body);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('supports a controlled query with server results and loading', async () => {
    const user = userEvent.setup();
    function Remote() {
      const [query, setQuery] = useState('');
      const results: CommandItem[] = query
        ? [{ id: 'doc', label: `Document about ${query}`, onSelect: vi.fn() }]
        : [];
      return (
        <CommandPalette
          defaultOpen
          items={results}
          query={query}
          onQueryChange={setQuery}
          filter={null}
          loading={query === 'wait'}
          loadingMessage="Searching…"
          title="Search documents"
          footer={<span>Powered by search</span>}
        />
      );
    }
    render(<Remote />);
    const field = screen.getByRole('combobox', { name: 'Search documents' });
    await user.type(field, 'zq');
    expect(screen.getByRole('option')).toHaveTextContent('Document about zq');
    expect(screen.getByRole('option').querySelector('mark')).toBeNull();
    await user.clear(field);
    await user.type(field, 'wait');
    expect(screen.getByRole('status')).toHaveTextContent('Searching…');
    expect(field).toHaveAttribute('aria-busy', 'true');
    expect(screen.getByText('Powered by search')).toBeInTheDocument();
  });

  it('ignores Enter while an IME composition is in progress', () => {
    const items = makeItems();
    render(<CommandPalette items={items} defaultOpen />);
    fireEvent.keyDown(input(), { key: 'Enter', isComposing: true });
    expect(items[0]?.onSelect).not.toHaveBeenCalled();
  });

  it('does not toggle when another handler already used the shortcut', () => {
    render(<CommandPalette items={makeItems()} />);
    const event = new KeyboardEvent('keydown', {
      key: 'k',
      ctrlKey: true,
      bubbles: true,
      cancelable: true,
    });
    event.preventDefault();
    act(() => {
      document.body.dispatchEvent(event);
    });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('has no axe violations', async () => {
    const user = userEvent.setup();
    const { baseElement } = render(<CommandPalette items={makeItems()} defaultOpen />);
    await expectNoA11yViolations(baseElement);
    await user.keyboard('zzzz');
    await expectNoA11yViolations(baseElement);
  });
});

describe('matchesHotkey', () => {
  const press = (
    key: string,
    mods: Partial<Record<'metaKey' | 'ctrlKey' | 'altKey' | 'shiftKey', boolean>> = {},
  ) => ({
    key,
    metaKey: false,
    ctrlKey: false,
    altKey: false,
    shiftKey: false,
    ...mods,
  });

  it('maps mod to Command on Apple platforms and Control elsewhere', () => {
    expect(matchesHotkey(press('k', { metaKey: true }), 'mod+k', true)).toBe(true);
    expect(matchesHotkey(press('k', { ctrlKey: true }), 'mod+k', true)).toBe(false);
    expect(matchesHotkey(press('k', { ctrlKey: true }), 'mod+k', false)).toBe(true);
  });

  it('requires the exact modifiers', () => {
    expect(
      matchesHotkey(press('P', { ctrlKey: true, shiftKey: true }), 'ctrl+shift+p', false),
    ).toBe(true);
    expect(matchesHotkey(press('p', { ctrlKey: true }), 'ctrl+shift+p', false)).toBe(false);
    expect(matchesHotkey(press('/', {}), '/', false)).toBe(true);
    expect(matchesHotkey(press('/', { altKey: true }), '/', false)).toBe(false);
    expect(matchesHotkey(press('j', { altKey: true }), 'option+j', false)).toBe(true);
    expect(matchesHotkey(press('j', { metaKey: true }), 'cmd+j', false)).toBe(true);
  });
});

describe('defaultCommandFilter', () => {
  const item: CommandItem = {
    id: 'x',
    label: 'Invite people',
    description: 'Send email invitations',
    keywords: ['team', 'members'],
    onSelect: () => undefined,
  };

  it('prefers label matches and halves the score of other fields', () => {
    expect(defaultCommandFilter(item, 'inv')?.indices).toEqual([0, 1, 2]);
    const keyword = defaultCommandFilter(item, 'members');
    expect(keyword?.indices).toEqual([]);
    expect(keyword?.score).toBeGreaterThan(0);
    expect(defaultCommandFilter(item, 'email')).not.toBeNull();
    expect(defaultCommandFilter(item, 'zebra')).toBeNull();
    expect(
      defaultCommandFilter({ ...item, description: undefined, keywords: undefined }, 'team'),
    ).toBeNull();
  });
});
