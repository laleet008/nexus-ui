import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { expectNoA11yViolations } from '../../test/axe';
import { Button } from '../Button';
import { AlertDialog } from './AlertDialog';

function renderDialog(props: Partial<Parameters<typeof AlertDialog>[0]> = {}) {
  return render(
    <AlertDialog
      trigger={<Button>Delete</Button>}
      title="Delete 3 files?"
      description="This permanently removes the files. You can’t undo this."
      confirmLabel="Delete files"
      onConfirm={() => undefined}
      {...props}
    />,
  );
}

describe('AlertDialog', () => {
  it('opens an alertdialog with focus on Cancel', async () => {
    const user = userEvent.setup();
    renderDialog();
    await user.click(screen.getByRole('button', { name: 'Delete' }));
    const dialog = screen.getByRole('alertdialog', { name: 'Delete 3 files?' });
    expect(dialog).toHaveAccessibleDescription(
      'This permanently removes the files. You can’t undo this.',
    );
    expect(screen.getByRole('button', { name: 'Cancel' })).toHaveFocus();
  });

  it('confirms synchronously and closes', async () => {
    const user = userEvent.setup();
    const onConfirm = vi.fn();
    renderDialog({ onConfirm });
    await user.click(screen.getByRole('button', { name: 'Delete' }));
    await user.click(screen.getByRole('button', { name: 'Delete files' }));
    expect(onConfirm).toHaveBeenCalledOnce();
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
  });

  it('cancels with the button and Escape, but not the backdrop', async () => {
    const user = userEvent.setup();
    const onCancel = vi.fn();
    renderDialog({ onCancel, tone: 'primary' });
    await user.click(screen.getByRole('button', { name: 'Delete' }));
    await user.click(document.querySelector('[class~="backdrop"]')!);
    expect(screen.getByRole('alertdialog')).toBeInTheDocument();
    await user.keyboard('{Escape}');
    expect(onCancel).toHaveBeenCalledOnce();
    expect(screen.getByRole('button', { name: 'Delete' })).toHaveFocus();
    await user.click(screen.getByRole('button', { name: 'Delete' }));
    await user.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(onCancel).toHaveBeenCalledTimes(2);
  });

  it('waits for an async confirm and shows its error', async () => {
    const user = userEvent.setup();
    let reject: (reason: Error) => void = () => undefined;
    let resolve: () => void = () => undefined;
    const onConfirm = vi
      .fn<() => Promise<void>>()
      .mockImplementationOnce(() => new Promise((_, rejectPromise) => (reject = rejectPromise)))
      .mockImplementationOnce(() => new Promise((resolvePromise) => (resolve = resolvePromise)));
    renderDialog({ onConfirm, defaultOpen: true });
    await user.click(screen.getByRole('button', { name: 'Delete files' }));
    expect(screen.getByRole('alertdialog')).toHaveAttribute('aria-busy', 'true');
    expect(screen.getByRole('button', { name: 'Cancel' })).toBeDisabled();
    await user.keyboard('{Escape}');
    expect(screen.getByRole('alertdialog')).toBeInTheDocument();
    reject(new Error('The server is unavailable.'));
    expect(await screen.findByRole('alert')).toHaveTextContent('The server is unavailable.');
    await user.click(screen.getByRole('button', { name: 'Delete files' }));
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    resolve();
    await vi.waitFor(() => {
      expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
    });
  });

  it('falls back to a generic error message', async () => {
    const user = userEvent.setup();
    renderDialog({ defaultOpen: true, onConfirm: () => Promise.reject(new Error('')) });
    await user.click(screen.getByRole('button', { name: 'Delete files' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Something went wrong. Try again.');
  });

  it('lets the trigger cancel opening', async () => {
    const user = userEvent.setup();
    renderDialog({ trigger: <Button onClick={(event) => event.preventDefault()}>Delete</Button> });
    await user.click(screen.getByRole('button', { name: 'Delete' }));
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
  });

  it('has no axe violations', async () => {
    const { baseElement } = renderDialog({ defaultOpen: true, children: <p>3 files selected.</p> });
    await expectNoA11yViolations(baseElement);
  });
});
