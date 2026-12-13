import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useRef, useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { expectNoA11yViolations } from '../../test/axe';
import { Button } from '../Button';
import { Input } from '../Input';
import { Modal } from './Modal';

function Example(props: Partial<Parameters<typeof Modal>[0]>) {
  return (
    <Modal
      title="Invite people"
      description="They will get an email with a link."
      trigger={<Button>Invite</Button>}
      footer={<Button variant="primary">Send</Button>}
      {...props}
    >
      <Input aria-label="Email" />
    </Modal>
  );
}

describe('Modal', () => {
  it('opens from the trigger with a labelled, described modal dialog', async () => {
    const user = userEvent.setup();
    render(<Example />);
    const trigger = screen.getByRole('button', { name: 'Invite' });
    expect(trigger).toHaveAttribute('aria-haspopup', 'dialog');
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    await user.click(trigger);
    const dialog = screen.getByRole('dialog', { name: 'Invite people' });
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(dialog).toHaveAccessibleDescription('They will get an email with a link.');
    expect(trigger).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('button', { name: 'Close' })).toHaveFocus();
    expect(document.body.style.overflow).toBe('hidden');
  });

  it('traps Tab inside and restores focus on Escape', async () => {
    const user = userEvent.setup();
    render(<Example />);
    await user.click(screen.getByRole('button', { name: 'Invite' }));
    await user.tab();
    expect(screen.getByRole('textbox', { name: 'Email' })).toHaveFocus();
    await user.tab();
    expect(screen.getByRole('button', { name: 'Send' })).toHaveFocus();
    await user.tab();
    expect(screen.getByRole('button', { name: 'Close' })).toHaveFocus();
    await user.tab({ shift: true });
    expect(screen.getByRole('button', { name: 'Send' })).toHaveFocus();
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Invite' })).toHaveFocus();
    expect(document.body.style.overflow).toBe('');
  });

  it('closes with the close button and the backdrop', async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    render(<Example onOpenChange={onOpenChange} />);
    await user.click(screen.getByRole('button', { name: 'Invite' }));
    await user.click(screen.getByRole('button', { name: 'Close' }));
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
    await user.click(screen.getByRole('button', { name: 'Invite' }));
    const backdrop = document.querySelector('[class~="backdrop"]')!;
    await user.click(backdrop);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('can require an explicit action to close', async () => {
    const user = userEvent.setup();
    render(<Example defaultOpen closeOnBackdrop={false} closeOnEscape={false} hideCloseButton />);
    await user.keyboard('{Escape}');
    await user.click(document.querySelector('[class~="backdrop"]')!);
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Close' })).not.toBeInTheDocument();
  });

  it('focuses the initial focus element and returns focus to a chosen element', async () => {
    const user = userEvent.setup();
    function WithRefs() {
      const inputRef = useRef<HTMLInputElement>(null);
      const afterRef = useRef<HTMLButtonElement>(null);
      const [open, setOpen] = useState(false);
      return (
        <>
          <Button onClick={() => setOpen(true)}>Open</Button>
          <Button ref={afterRef}>After</Button>
          <Modal
            title="Rename"
            open={open}
            onOpenChange={setOpen}
            initialFocusRef={inputRef}
            finalFocusRef={afterRef}
          >
            <Input ref={inputRef} aria-label="Name" />
          </Modal>
        </>
      );
    }
    render(<WithRefs />);
    await user.click(screen.getByRole('button', { name: 'Open' }));
    expect(screen.getByRole('textbox', { name: 'Name' })).toHaveFocus();
    await user.keyboard('{Escape}');
    expect(screen.getByRole('button', { name: 'After' })).toHaveFocus();
  });

  it('lets the trigger cancel opening', async () => {
    const user = userEvent.setup();
    render(
      <Example trigger={<Button onClick={(event) => event.preventDefault()}>Invite</Button>} />,
    );
    await user.click(screen.getByRole('button', { name: 'Invite' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('closes only the top dialog when nested', async () => {
    const user = userEvent.setup();
    render(
      <Modal title="Outer" defaultOpen>
        <Modal title="Inner" trigger={<Button>Open inner</Button>}>
          Inner content
        </Modal>
      </Modal>,
    );
    await user.click(screen.getByRole('button', { name: 'Open inner' }));
    expect(screen.getByRole('dialog', { name: 'Inner' })).toBeInTheDocument();
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog', { name: 'Inner' })).not.toBeInTheDocument();
    expect(screen.getByRole('dialog', { name: 'Outer' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Open inner' })).toHaveFocus();
  });

  it('applies sizes', () => {
    render(<Modal title="Wide" defaultOpen size="xl" />);
    expect(screen.getByRole('dialog')).toHaveAttribute('data-size', 'xl');
  });

  it('has no axe violations', async () => {
    const { baseElement } = render(<Example defaultOpen />);
    await expectNoA11yViolations(baseElement);
  });
});
