import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { EditIcon } from '../../icons';
import { expectNoA11yViolations } from '../../test/axe';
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

function Example({
  onRename = vi.fn(),
  onDelete = vi.fn(),
  onShare = vi.fn(),
}: {
  onRename?: (event: Event) => void;
  onDelete?: () => void;
  onShare?: () => void;
}) {
  return (
    <>
      <Menu>
        <MenuTrigger>Actions</MenuTrigger>
        <MenuContent>
          <MenuGroup label="File">
            <MenuItem icon={<EditIcon />} shortcut={['F2']} onSelect={onRename}>
              Rename
            </MenuItem>
            <MenuItem disabled>Move</MenuItem>
            <MenuSub>
              <MenuSubTrigger>Share</MenuSubTrigger>
              <MenuSubContent>
                <MenuItem onSelect={onShare}>Copy link</MenuItem>
                <MenuItem>Email</MenuItem>
              </MenuSubContent>
            </MenuSub>
          </MenuGroup>
          <MenuSeparator />
          <MenuItem destructive onSelect={onDelete}>
            Delete
          </MenuItem>
        </MenuContent>
      </Menu>
      <button type="button">After</button>
    </>
  );
}

const focused = () => document.activeElement;

describe('Menu', () => {
  it('opens from the trigger and focuses the first item', async () => {
    const user = userEvent.setup();
    render(<Example />);
    const trigger = screen.getByRole('button', { name: 'Actions' });
    expect(trigger).toHaveAttribute('aria-haspopup', 'menu');
    await user.click(trigger);
    const menu = screen.getByRole('menu', { name: 'Actions' });
    expect(trigger).toHaveAttribute('aria-expanded', 'true');
    expect(trigger).toHaveAttribute('aria-controls', menu.id);
    expect(screen.getByRole('menuitem', { name: /Rename/ })).toHaveFocus();
    expect(screen.getByRole('group', { name: 'File' })).toBeInTheDocument();
    expect(screen.getByRole('separator')).toBeInTheDocument();
  });

  it('opens on the last item with ArrowUp and wraps with arrows', async () => {
    const user = userEvent.setup();
    render(<Example />);
    screen.getByRole('button', { name: 'Actions' }).focus();
    await user.keyboard('{ArrowUp}');
    expect(screen.getByRole('menuitem', { name: 'Delete' })).toHaveFocus();
    await user.keyboard('{ArrowDown}');
    expect(screen.getByRole('menuitem', { name: /Rename/ })).toHaveFocus();
    await user.keyboard('{ArrowUp}');
    expect(screen.getByRole('menuitem', { name: 'Delete' })).toHaveFocus();
    await user.keyboard('{Home}');
    expect(screen.getByRole('menuitem', { name: /Rename/ })).toHaveFocus();
    await user.keyboard('{ArrowDown}');
    expect(screen.getByRole('menuitem', { name: 'Move' })).toHaveFocus();
    expect(focused()).toHaveAttribute('aria-disabled', 'true');
    await user.keyboard('{End}');
    expect(screen.getByRole('menuitem', { name: 'Delete' })).toHaveFocus();
  });

  it('runs actions, closes and returns focus to the trigger', async () => {
    const user = userEvent.setup();
    const onDelete = vi.fn();
    render(<Example onDelete={onDelete} />);
    screen.getByRole('button', { name: 'Actions' }).focus();
    await user.keyboard('{ArrowDown}{End}{Enter}');
    expect(onDelete).toHaveBeenCalledOnce();
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Actions' })).toHaveFocus();
  });

  it('keeps the menu open when onSelect prevents default', async () => {
    const user = userEvent.setup();
    render(<Example onRename={(event) => event.preventDefault()} />);
    await user.click(screen.getByRole('button', { name: 'Actions' }));
    await user.keyboard(' ');
    expect(screen.getByRole('menu')).toBeInTheDocument();
  });

  it('ignores disabled items', async () => {
    const user = userEvent.setup();
    render(<Example />);
    await user.click(screen.getByRole('button', { name: 'Actions' }));
    await user.click(screen.getByRole('menuitem', { name: 'Move' }));
    expect(screen.getByRole('menu')).toBeInTheDocument();
  });

  it('jumps with typeahead', async () => {
    const user = userEvent.setup();
    render(<Example />);
    await user.click(screen.getByRole('button', { name: 'Actions' }));
    await user.keyboard('d');
    expect(screen.getByRole('menuitem', { name: 'Delete' })).toHaveFocus();
    await new Promise((resolve) => setTimeout(resolve, 600));
    await user.keyboard('sh');
    expect(screen.getByRole('menuitem', { name: 'Share' })).toHaveFocus();
    expect(screen.getByRole('menu')).toHaveAttribute('dir', 'ltr');
  });

  it('closes with Escape, Tab, toggling and outside presses', async () => {
    const user = userEvent.setup();
    render(<Example />);
    const trigger = screen.getByRole('button', { name: 'Actions' });
    await user.click(trigger);
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
    await user.click(trigger);
    await user.tab();
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'After' })).toHaveFocus();
    await user.click(trigger);
    await user.click(trigger);
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
    await user.click(trigger);
    await user.click(screen.getByRole('button', { name: 'After' }));
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
  });

  it('opens submenus with ArrowRight and closes them with ArrowLeft and Escape', async () => {
    const user = userEvent.setup();
    const onShare = vi.fn();
    render(<Example onShare={onShare} />);
    await user.click(screen.getByRole('button', { name: 'Actions' }));
    await user.keyboard('{ArrowDown}{ArrowDown}');
    const subTrigger = screen.getByRole('menuitem', { name: 'Share' });
    expect(subTrigger).toHaveFocus();
    expect(subTrigger).toHaveAttribute('aria-haspopup', 'menu');
    await user.keyboard('{ArrowRight}');
    expect(subTrigger).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('menuitem', { name: 'Copy link' })).toHaveFocus();
    await user.keyboard('{ArrowDown}{ArrowDown}');
    expect(screen.getByRole('menuitem', { name: 'Copy link' })).toHaveFocus();
    await user.keyboard('{ArrowLeft}');
    expect(subTrigger).toHaveFocus();
    expect(screen.queryByRole('menuitem', { name: 'Copy link' })).not.toBeInTheDocument();
    await user.keyboard('{Enter}');
    await user.keyboard('{Escape}');
    expect(subTrigger).toHaveFocus();
    expect(screen.getAllByRole('menu')).toHaveLength(1);
    await user.keyboard(' ');
    await user.keyboard('{Enter}');
    expect(onShare).toHaveBeenCalledOnce();
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Actions' })).toHaveFocus();
  });

  it('mirrors submenu arrows in RTL', async () => {
    const user = userEvent.setup();
    render(
      <div dir="rtl">
        <Example />
      </div>,
    );
    await user.click(screen.getByRole('button', { name: 'Actions' }));
    await user.keyboard('{ArrowDown}{ArrowDown}{ArrowLeft}');
    expect(screen.getByRole('menuitem', { name: 'Copy link' })).toHaveFocus();
    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('menuitem', { name: 'Share' })).toHaveFocus();
  });

  it('opens submenus on hover and closes them when a sibling is hovered', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    render(<Example />);
    await user.click(screen.getByRole('button', { name: 'Actions' }));
    await user.hover(screen.getByRole('menuitem', { name: 'Share' }));
    act(() => {
      vi.advanceTimersByTime(150);
    });
    expect(screen.getByRole('menuitem', { name: 'Copy link' })).toBeInTheDocument();
    expect(screen.getByRole('menuitem', { name: 'Share' })).toHaveFocus();
    await user.hover(screen.getByRole('menuitem', { name: 'Delete' }));
    expect(screen.getByRole('menuitem', { name: 'Delete' })).toHaveFocus();
    expect(screen.queryByRole('menuitem', { name: 'Copy link' })).not.toBeInTheDocument();
    await user.hover(screen.getByRole('menuitem', { name: 'Share' }));
    await user.unhover(screen.getByRole('menuitem', { name: 'Share' }));
    act(() => {
      vi.advanceTimersByTime(150);
    });
    expect(screen.queryByRole('menuitem', { name: 'Copy link' })).not.toBeInTheDocument();
    await user.click(screen.getByRole('menuitem', { name: 'Share' }));
    expect(screen.getByRole('menuitem', { name: 'Copy link' })).toHaveFocus();
    vi.useRealTimers();
  });

  it('toggles checkbox items and picks radio items while staying open', async () => {
    const user = userEvent.setup();
    const onCheckedChange = vi.fn();
    const onValueChange = vi.fn();
    render(
      <Menu>
        <MenuTrigger>View</MenuTrigger>
        <MenuContent>
          <MenuCheckboxItem defaultChecked onCheckedChange={onCheckedChange}>
            Show grid
          </MenuCheckboxItem>
          <MenuCheckboxItem disabled>Show rulers</MenuCheckboxItem>
          <MenuRadioGroup label="Density" defaultValue="comfortable" onValueChange={onValueChange}>
            <MenuRadioItem value="compact">Compact</MenuRadioItem>
            <MenuRadioItem value="comfortable">Comfortable</MenuRadioItem>
            <MenuRadioItem value="spacious" disabled>
              Spacious
            </MenuRadioItem>
          </MenuRadioGroup>
          <MenuCheckboxItem closeOnSelect>Full screen</MenuCheckboxItem>
        </MenuContent>
      </Menu>,
    );
    await user.click(screen.getByRole('button', { name: 'View' }));
    const grid = screen.getByRole('menuitemcheckbox', { name: 'Show grid' });
    expect(grid).toHaveAttribute('aria-checked', 'true');
    await user.keyboard('{Enter}');
    expect(onCheckedChange).toHaveBeenLastCalledWith(false);
    expect(grid).toHaveAttribute('aria-checked', 'false');
    await user.click(screen.getByRole('menuitemcheckbox', { name: 'Show rulers' }));
    expect(screen.getByRole('menuitemcheckbox', { name: 'Show rulers' })).toHaveAttribute(
      'aria-checked',
      'false',
    );
    expect(screen.getByRole('group', { name: 'Density' })).toBeInTheDocument();
    await user.click(screen.getByRole('menuitemradio', { name: 'Compact' }));
    expect(onValueChange).toHaveBeenLastCalledWith('compact');
    expect(screen.getByRole('menuitemradio', { name: 'Compact' })).toHaveAttribute(
      'aria-checked',
      'true',
    );
    screen.getByRole('menuitemradio', { name: 'Comfortable' }).focus();
    await user.keyboard(' ');
    expect(onValueChange).toHaveBeenLastCalledWith('comfortable');
    await user.click(screen.getByRole('menuitemradio', { name: 'Spacious' }));
    expect(onValueChange).toHaveBeenCalledTimes(2);
    await user.click(screen.getByRole('menuitemcheckbox', { name: 'Full screen' }));
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
  });

  it('closes on select for radio items when asked', async () => {
    const user = userEvent.setup();
    render(
      <Menu defaultOpen>
        <MenuTrigger>Sort</MenuTrigger>
        <MenuContent>
          <MenuRadioGroup>
            <MenuRadioItem value="name" closeOnSelect>
              Name
            </MenuRadioItem>
          </MenuRadioGroup>
        </MenuContent>
      </Menu>,
    );
    await user.click(screen.getByRole('menuitemradio', { name: 'Name' }));
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
  });

  it('lets the trigger cancel its default behaviour', async () => {
    const user = userEvent.setup();
    render(
      <Menu>
        <MenuTrigger
          onClick={(event) => event.preventDefault()}
          onKeyDown={(event) => event.preventDefault()}
        >
          Locked
        </MenuTrigger>
        <MenuContent>
          <MenuItem>Item</MenuItem>
        </MenuContent>
      </Menu>,
    );
    await user.click(screen.getByRole('button', { name: 'Locked' }));
    await user.keyboard('{ArrowDown}');
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
  });

  it('requires a Menu around its parts', () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    expect(() => render(<MenuItem>Orphan</MenuItem>)).toThrow(
      'Menu parts must be rendered inside <Menu>.',
    );
    expect(() =>
      render(
        <Menu>
          <MenuSubTrigger>Orphan</MenuSubTrigger>
        </Menu>,
      ),
    ).toThrow('MenuSubTrigger must be rendered inside <MenuSub>.');
  });

  it('has no axe violations while open with a submenu', async () => {
    const user = userEvent.setup();
    const { baseElement } = render(<Example />);
    await user.click(screen.getByRole('button', { name: 'Actions' }));
    await user.keyboard('{ArrowDown}{ArrowDown}{ArrowRight}');
    await expectNoA11yViolations(baseElement);
  });
});
