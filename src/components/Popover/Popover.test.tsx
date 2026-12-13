import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useRef } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { expectNoA11yViolations } from '../../test/axe';
import { Input } from '../Input';
import { Popover, PopoverClose, PopoverContent, PopoverTrigger } from './Popover';

function Example(props: Partial<Parameters<typeof Popover>[0]>) {
  return (
    <>
      <Popover {...props}>
        <PopoverTrigger>Share</PopoverTrigger>
        <PopoverContent title="Share link" showClose>
          <Input aria-label="Link" defaultValue="https://example.com" readOnly />
          <PopoverClose>Done</PopoverClose>
        </PopoverContent>
      </Popover>
      <button type="button">Elsewhere</button>
    </>
  );
}

describe('Popover', () => {
  it('toggles a labelled non-modal dialog and moves focus inside', async () => {
    const user = userEvent.setup();
    render(<Example />);
    const trigger = screen.getByRole('button', { name: 'Share' });
    expect(trigger).toHaveAttribute('aria-haspopup', 'dialog');
    await user.click(trigger);
    const dialog = screen.getByRole('dialog', { name: 'Share link' });
    expect(trigger).toHaveAttribute('aria-expanded', 'true');
    expect(trigger).toHaveAttribute('aria-controls', dialog.id);
    expect(dialog).not.toHaveAttribute('aria-modal');
    expect(screen.getByRole('button', { name: 'Close' })).toHaveFocus();
    await user.click(trigger);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('closes on Escape, Close and PopoverClose, returning focus to the trigger', async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    render(<Example onOpenChange={onOpenChange} />);
    const trigger = screen.getByRole('button', { name: 'Share' });
    await user.click(trigger);
    await user.keyboard('{Escape}');
    expect(trigger).toHaveFocus();
    await user.click(trigger);
    await user.click(screen.getByRole('button', { name: 'Done' }));
    expect(trigger).toHaveFocus();
    await user.click(trigger);
    await user.click(screen.getByRole('button', { name: 'Close' }));
    expect(onOpenChange).toHaveBeenCalledTimes(6);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('does not trap focus, and leaves focus where the person clicked outside', async () => {
    const user = userEvent.setup();
    render(<Example />);
    await user.click(screen.getByRole('button', { name: 'Share' }));
    await user.tab();
    await user.tab();
    await user.tab();
    expect(screen.getByRole('button', { name: 'Done' })).not.toHaveFocus();
    await user.click(screen.getByRole('button', { name: 'Elsewhere' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Elsewhere' })).toHaveFocus();
  });

  it('traps focus in modal mode and honours initial focus', async () => {
    const user = userEvent.setup();
    function ModalExample() {
      const inputRef = useRef<HTMLInputElement>(null);
      return (
        <Popover modal defaultOpen={false}>
          <PopoverTrigger>Rename</PopoverTrigger>
          <PopoverContent aria-label="Rename" initialFocusRef={inputRef} arrow={false}>
            <Input ref={inputRef} aria-label="Name" />
            <PopoverClose>Save</PopoverClose>
          </PopoverContent>
        </Popover>
      );
    }
    render(<ModalExample />);
    await user.click(screen.getByRole('button', { name: 'Rename' }));
    expect(screen.getByRole('dialog', { name: 'Rename' })).toHaveAttribute('aria-modal', 'true');
    expect(screen.getByRole('textbox', { name: 'Name' })).toHaveFocus();
    await user.tab();
    await user.tab();
    expect(screen.getByRole('textbox', { name: 'Name' })).toHaveFocus();
  });

  it('lets the trigger and close button cancel their default', async () => {
    const user = userEvent.setup();
    render(
      <Popover defaultOpen>
        <PopoverTrigger onClick={(event) => event.preventDefault()}>Info</PopoverTrigger>
        <PopoverContent aria-label="Info">
          <PopoverClose onClick={(event) => event.preventDefault()}>Keep open</PopoverClose>
        </PopoverContent>
      </Popover>,
    );
    await user.click(screen.getByRole('button', { name: 'Keep open' }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Info' }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('requires the parts to be inside Popover', () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    expect(() => render(<PopoverTrigger>Orphan</PopoverTrigger>)).toThrow(
      'Popover parts must be rendered inside <Popover>.',
    );
  });

  it('has no axe violations', async () => {
    const user = userEvent.setup();
    const { baseElement } = render(<Example />);
    await user.click(screen.getByRole('button', { name: 'Share' }));
    await expectNoA11yViolations(baseElement);
  });
});
