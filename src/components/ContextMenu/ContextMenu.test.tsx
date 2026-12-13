import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { expectNoA11yViolations } from '../../test/axe';
import { MenuItem, MenuSub, MenuSubContent, MenuSubTrigger } from '../Menu';
import { ContextMenu, ContextMenuContent, ContextMenuTrigger } from './ContextMenu';

function Example({
  onRename = vi.fn(),
  disabled = false,
  onOpenChange,
}: {
  onRename?: () => void;
  disabled?: boolean;
  onOpenChange?: (open: boolean) => void;
}) {
  return (
    <>
      <ContextMenu onOpenChange={onOpenChange}>
        <ContextMenuTrigger disabled={disabled} data-testid="area">
          <button type="button">report.pdf</button>
        </ContextMenuTrigger>
        <ContextMenuContent aria-label="File actions">
          <MenuItem onSelect={onRename}>Rename</MenuItem>
          <MenuSub>
            <MenuSubTrigger>Move to</MenuSubTrigger>
            <MenuSubContent>
              <MenuItem>Archive</MenuItem>
            </MenuSubContent>
          </MenuSub>
        </ContextMenuContent>
      </ContextMenu>
      <button type="button">Elsewhere</button>
    </>
  );
}

describe('ContextMenu', () => {
  it('opens at the pointer on right click and focuses the first item', async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    render(<Example onOpenChange={onOpenChange} />);
    await user.pointer({
      keys: '[MouseRight]',
      target: screen.getByRole('button', { name: 'report.pdf' }),
    });
    const menu = screen.getByRole('menu', { name: 'File actions' });
    expect(menu).not.toHaveAttribute('aria-labelledby');
    expect(screen.getByRole('menuitem', { name: 'Rename' })).toHaveFocus();
    expect(onOpenChange).toHaveBeenCalledWith(true);
    expect(screen.getByTestId('area')).toHaveAttribute('data-state', 'open');
  });

  it('cancels the native menu only when enabled', () => {
    const { rerender } = render(<Example />);
    const area = screen.getByTestId('area');
    expect(fireEvent.contextMenu(area, { clientX: 40, clientY: 20 })).toBe(false);
    expect(screen.getByRole('menu')).toBeInTheDocument();
    fireEvent.keyDown(screen.getByRole('menuitem', { name: 'Rename' }), { key: 'Escape' });
    rerender(<Example disabled />);
    expect(fireEvent.contextMenu(area)).toBe(true);
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
    expect(area).toHaveAttribute('data-disabled', 'true');
  });

  it('opens from the keyboard and returns focus to the focused element', async () => {
    const user = userEvent.setup();
    const onRename = vi.fn();
    render(<Example onRename={onRename} />);
    const file = screen.getByRole('button', { name: 'report.pdf' });
    file.focus();
    await user.keyboard('{Shift>}{F10}{/Shift}');
    expect(screen.getByRole('menuitem', { name: 'Rename' })).toHaveFocus();
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
    expect(file).toHaveFocus();
    await user.keyboard('{ContextMenu}');
    await user.keyboard('{Enter}');
    expect(onRename).toHaveBeenCalledOnce();
    expect(file).toHaveFocus();
  });

  it('ignores other keys, F10 alone and handlers that cancel', async () => {
    const user = userEvent.setup();
    render(
      <ContextMenu>
        <ContextMenuTrigger
          onContextMenu={(event) => event.preventDefault()}
          onKeyDown={(event) => {
            if (event.key === 'ContextMenu') event.preventDefault();
          }}
        >
          <button type="button">Locked</button>
        </ContextMenuTrigger>
        <ContextMenuContent aria-label="Actions">
          <MenuItem>Item</MenuItem>
        </ContextMenuContent>
      </ContextMenu>,
    );
    screen.getByRole('button', { name: 'Locked' }).focus();
    await user.keyboard('{F10}a{ContextMenu}');
    fireEvent.contextMenu(screen.getByRole('button', { name: 'Locked' }));
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
  });

  it('closes on an outside press and reopens at a new point', async () => {
    const user = userEvent.setup();
    render(<Example />);
    const area = screen.getByTestId('area');
    fireEvent.contextMenu(area, { clientX: 10, clientY: 10 });
    await user.click(screen.getByRole('button', { name: 'Elsewhere' }));
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
    fireEvent.contextMenu(area, { clientX: 30, clientY: 30 });
    expect(screen.getByRole('menu')).toBeInTheDocument();
  });

  it('does not restore focus to the body after a pointer open', async () => {
    const user = userEvent.setup();
    render(<Example />);
    fireEvent.contextMenu(screen.getByTestId('area'));
    expect(screen.getByRole('menuitem', { name: 'Rename' })).toHaveFocus();
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
    expect(document.body).toHaveFocus();
  });

  it('places submenus on the mirrored side in RTL', async () => {
    const user = userEvent.setup();
    render(
      <div dir="rtl">
        <Example />
      </div>,
    );
    screen.getByRole('button', { name: 'report.pdf' }).focus();
    await user.keyboard('{Shift>}{F10}{/Shift}');
    expect(screen.getByRole('menu')).toHaveAttribute('dir', 'rtl');
    await user.keyboard('{ArrowDown}{ArrowLeft}');
    expect(screen.getByRole('menuitem', { name: 'Archive' })).toHaveFocus();
  });

  it('has no axe violations while open', async () => {
    const { baseElement } = render(<Example />);
    fireEvent.contextMenu(screen.getByTestId('area'));
    await expectNoA11yViolations(baseElement);
  });
});
