import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { expectNoA11yViolations } from '../../test/axe';
import { ToastProvider, useToast, type ToastApi, type ToastProviderProps } from './Toast';

let api: ToastApi;

function Capture() {
  api = useToast();
  return <button type="button">Page button</button>;
}

function setup(props: Partial<ToastProviderProps> = {}) {
  return render(
    <ToastProvider {...props}>
      <Capture />
    </ToastProvider>,
  );
}

const region = () => screen.getByRole('region', { name: /Notifications/ });
const toasts = () => within(region()).queryAllByRole('listitem');

beforeEach(() => {
  // Date is faked too: paused timers measure elapsed time with Date.now().
  vi.useFakeTimers({
    shouldAdvanceTime: true,
    toFake: ['setTimeout', 'clearTimeout', 'setInterval', 'clearInterval', 'Date'],
  });
});

afterEach(() => {
  vi.useRealTimers();
});

const user = () => userEvent.setup({ advanceTimers: vi.advanceTimersByTime });

describe('Toast', () => {
  it('shows a toast in a named region and announces it politely', () => {
    setup();
    act(() => {
      api.success('Changes saved', { description: 'Your profile is up to date.' });
    });
    expect(region()).toHaveAccessibleName('Notifications (F8)');
    expect(toasts()).toHaveLength(1);
    expect(toasts()[0]).toHaveTextContent('Changes saved');
    expect(screen.getByRole('status')).toHaveTextContent(
      'Success: Changes saved Your profile is up to date.',
    );
    expect(screen.getByRole('alert')).toHaveTextContent('');
  });

  it('announces errors assertively, using a custom announcement when given', () => {
    setup();
    act(() => {
      api.error(<strong>Upload failed</strong>, { announcement: 'Upload of report.pdf failed' });
    });
    expect(screen.getByRole('alert')).toHaveTextContent('Upload of report.pdf failed');
  });

  it('hides after its duration and removes the item', () => {
    setup({ duration: 3000 });
    act(() => {
      api.show({ title: 'Copied' });
    });
    act(() => {
      vi.advanceTimersByTime(2900);
    });
    expect(toasts()).toHaveLength(1);
    act(() => {
      vi.advanceTimersByTime(200);
    });
    expect(toasts()).toHaveLength(0);
  });

  it('pauses while hovered and resumes with the remaining time', async () => {
    setup({ duration: 2000 });
    act(() => {
      api.show({ title: 'Archived' });
    });
    act(() => {
      vi.advanceTimersByTime(1500);
    });
    // One user-event instance tracks where the pointer is between hover and unhover.
    const u = user();
    await u.hover(toasts()[0] as HTMLElement);
    act(() => {
      vi.advanceTimersByTime(5000);
    });
    expect(toasts()).toHaveLength(1);
    await u.unhover(toasts()[0] as HTMLElement);
    act(() => {
      vi.advanceTimersByTime(600);
    });
    expect(toasts()).toHaveLength(0);
  });

  it('pauses while the page is hidden', () => {
    setup({ duration: 1000 });
    act(() => {
      api.show({ title: 'Sent' });
    });
    const visibility = vi.spyOn(document, 'visibilityState', 'get').mockReturnValue('hidden');
    act(() => {
      document.dispatchEvent(new Event('visibilitychange'));
    });
    act(() => {
      vi.advanceTimersByTime(3000);
    });
    expect(toasts()).toHaveLength(1);
    visibility.mockReturnValue('visible');
    act(() => {
      document.dispatchEvent(new Event('visibilitychange'));
    });
    act(() => {
      vi.advanceTimersByTime(1100);
    });
    expect(toasts()).toHaveLength(0);
  });

  it('keeps toasts with actions until dismissed and runs the action', async () => {
    setup();
    const onUndo = vi.fn();
    act(() => {
      api.show({ title: 'Message deleted', action: { label: 'Undo', onClick: onUndo } });
    });
    act(() => {
      vi.advanceTimersByTime(60_000);
    });
    await user().click(screen.getByRole('button', { name: 'Undo' }));
    expect(onUndo).toHaveBeenCalledOnce();
    expect(toasts()).toHaveLength(0);
  });

  it('dismisses with the close button and calls onDismiss', async () => {
    setup({ dismissLabel: 'Close' });
    const onDismiss = vi.fn();
    act(() => {
      api.show({ title: 'Hello', onDismiss });
    });
    await user().click(screen.getByRole('button', { name: 'Close' }));
    expect(onDismiss).toHaveBeenCalledOnce();
    expect(toasts()).toHaveLength(0);
  });

  it('replaces a toast with the same id and drops the oldest beyond max', () => {
    setup({ max: 2 });
    act(() => {
      api.show({ id: 'sync', title: 'Syncing…' });
      api.show({ id: 'sync', title: 'Synced' });
    });
    expect(toasts()).toHaveLength(1);
    expect(toasts()[0]).toHaveTextContent('Synced');
    act(() => {
      api.show({ title: 'Second' });
      api.show({ title: 'Third' });
    });
    expect(toasts().map((toast) => toast.textContent)).toEqual(['Second', 'Third']);
    act(() => {
      api.dismiss();
    });
    expect(toasts()).toHaveLength(0);
  });

  it('updates a toast and ignores unknown ids', () => {
    setup();
    let id = '';
    act(() => {
      id = api.show({ title: 'Uploading', loading: true, duration: Infinity });
    });
    act(() => {
      api.update(id, { title: 'Uploaded', tone: 'success', loading: false });
      api.update('missing', { title: 'Nope' });
    });
    expect(toasts()[0]).toHaveTextContent('Uploaded');
    expect(screen.getByRole('status')).toHaveTextContent('Success: Uploaded');
  });

  it('follows a promise from loading to success or error', async () => {
    setup();
    let resolve: (value: number) => void = () => undefined;
    let reject: (reason: Error) => void = () => undefined;
    act(() => {
      void api.promise(
        new Promise<number>((done) => {
          resolve = done;
        }),
        { loading: 'Saving…', success: (count) => `Saved ${String(count)} items`, error: 'Failed' },
      );
    });
    expect(toasts()[0]).toHaveTextContent('Saving…');
    act(() => {
      vi.advanceTimersByTime(60_000);
    });
    expect(toasts()).toHaveLength(1);
    await act(async () => {
      resolve(3);
      await Promise.resolve();
    });
    expect(toasts()[0]).toHaveTextContent('Saved 3 items');
    act(() => {
      api.dismiss();
      vi.advanceTimersByTime(10);
    });
    const failing = new Promise<number>((_done, fail) => {
      reject = fail;
    });
    act(() => {
      api
        .promise(failing, {
          loading: 'Deleting…',
          success: 'Deleted',
          error: (reason) => `Could not delete: ${(reason as Error).message}`,
        })
        .catch(() => undefined);
    });
    await act(async () => {
      reject(new Error('locked'));
      await Promise.resolve();
      await Promise.resolve();
    });
    expect(screen.getByRole('alert')).toHaveTextContent('Error: Could not delete: locked');
  });

  it('moves focus to toasts with F8 and dismisses with Escape, returning focus', async () => {
    setup();
    const u = user();
    await u.keyboard('{F8}');
    expect(screen.getByRole('button', { name: 'Page button' })).not.toHaveFocus();
    act(() => {
      api.show({ title: 'First' });
      api.show({ title: 'Second' });
    });
    screen.getByRole('button', { name: 'Page button' }).focus();
    await u.keyboard('{F8}');
    expect(toasts()[0]).toHaveFocus();
    await u.keyboard('{Escape}');
    expect(toasts()[0]).toHaveTextContent('Second');
    expect(toasts()[0]).toHaveFocus();
    await u.keyboard('{Escape}');
    expect(toasts()).toHaveLength(0);
    expect(screen.getByRole('button', { name: 'Page button' })).toHaveFocus();
  });

  it('supports other placements and hotkeys', async () => {
    setup({ placement: 'top-center', hotkey: 'F6', label: 'Alerts' });
    act(() => {
      api.show({ title: 'Hi' });
    });
    const viewport = screen.getByRole('region', { name: 'Alerts (F6)' });
    expect(viewport).toHaveAttribute('data-side', 'top');
    expect(viewport).toHaveAttribute('data-align', 'center');
    await user().keyboard('{F6}');
    expect(within(viewport).getByRole('listitem')).toHaveFocus();
  });

  it('requires a provider', () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    expect(() => render(<Capture />)).toThrow('useToast must be used inside <ToastProvider>.');
  });

  it('has no axe violations', async () => {
    vi.useRealTimers();
    const { baseElement } = setup();
    act(() => {
      api.show({
        title: 'Invite sent',
        tone: 'info',
        action: { label: 'View', onClick: () => undefined },
      });
    });
    await expectNoA11yViolations(baseElement);
  });
});
