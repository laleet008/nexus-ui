import { act, fireEvent, render, renderHook, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useRef, useState, type ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';
import {
  useControllableState,
  useDismiss,
  useFocusTrap,
  useMediaQuery,
  usePrefersReducedMotion,
  usePresence,
  useResizeObserver,
  useRovingFocus,
  useScrollLock,
  useTypeahead,
} from '.';
import { getLayerCount } from '../primitives/layerStack';

describe('useControllableState', () => {
  it('manages internal state when uncontrolled', () => {
    const onChange = vi.fn();
    const { result } = renderHook(() => useControllableState({ defaultValue: 1, onChange }));
    act(() => result.current[1](2));
    expect(result.current[0]).toBe(2);
    expect(onChange).toHaveBeenCalledWith(2);
    act(() => result.current[1]((previous) => previous + 3));
    expect(result.current[0]).toBe(5);
  });

  it('defers to the controlled value and skips no-op updates', () => {
    const onChange = vi.fn();
    const { result, rerender } = renderHook(
      ({ value }) => useControllableState({ value, defaultValue: 0, onChange }),
      { initialProps: { value: 10 } },
    );
    act(() => result.current[1](11));
    expect(result.current[0]).toBe(10);
    expect(onChange).toHaveBeenCalledWith(11);
    rerender({ value: 11 });
    expect(result.current[0]).toBe(11);
    act(() => result.current[1](11));
    expect(onChange).toHaveBeenCalledTimes(1);
  });
});

function DismissHarness({ onDismiss, children }: { onDismiss: () => void; children?: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useDismiss({ enabled: true, onDismiss, refs: [ref] });
  return (
    <div ref={ref} data-testid="layer">
      <button type="button">inside</button>
      {children}
    </div>
  );
}

describe('useDismiss', () => {
  it('dismisses on Escape and outside pointerdown but not inside', async () => {
    const user = userEvent.setup();
    const onDismiss = vi.fn();
    render(
      <>
        <button type="button">outside</button>
        <DismissHarness onDismiss={onDismiss} />
      </>,
    );
    await user.click(screen.getByText('inside'));
    expect(onDismiss).not.toHaveBeenCalled();
    await user.click(screen.getByText('outside'));
    expect(onDismiss).toHaveBeenLastCalledWith('outside');
    await user.keyboard('{Escape}');
    expect(onDismiss).toHaveBeenLastCalledWith('escape');
  });

  it('only dismisses the topmost of nested layers', async () => {
    const user = userEvent.setup();
    const outer = vi.fn();
    const inner = vi.fn();
    render(
      <DismissHarness onDismiss={outer}>
        <DismissHarness onDismiss={inner} />
      </DismissHarness>,
    );
    expect(getLayerCount()).toBe(2);
    await user.keyboard('{Escape}');
    expect(inner).toHaveBeenCalledTimes(1);
    expect(outer).not.toHaveBeenCalled();
  });

  it('ignores events when disabled and respects option flags', () => {
    const onDismiss = vi.fn();
    function Disabled() {
      const ref = useRef<HTMLDivElement>(null);
      useDismiss({
        enabled: true,
        onDismiss,
        refs: [ref],
        closeOnEscape: false,
        closeOnOutsidePress: false,
      });
      return <div ref={ref} />;
    }
    render(<Disabled />);
    fireEvent.keyDown(document, { key: 'Escape' });
    fireEvent.pointerDown(document.body);
    expect(onDismiss).not.toHaveBeenCalled();
  });
});

function TrapHarness({ withInitial = false }: { withInitial?: boolean }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const initial = useRef<HTMLButtonElement>(null);
  useFocusTrap(ref, { active: open, initialFocusRef: withInitial ? initial : undefined });
  return (
    <>
      <button type="button" onClick={() => setOpen(true)}>
        open
      </button>
      <button type="button">page</button>
      {open && (
        <div ref={ref} tabIndex={-1}>
          <button type="button">first</button>
          <button type="button" ref={initial}>
            second
          </button>
          <button type="button" onClick={() => setOpen(false)}>
            close
          </button>
        </div>
      )}
    </>
  );
}

describe('useFocusTrap', () => {
  it('moves focus in, wraps Tab in both directions and restores focus', async () => {
    const user = userEvent.setup();
    render(<TrapHarness />);
    await user.click(screen.getByText('open'));
    expect(screen.getByText('first')).toHaveFocus();
    await user.tab({ shift: true });
    expect(screen.getByText('close')).toHaveFocus();
    await user.tab();
    expect(screen.getByText('first')).toHaveFocus();
    await user.click(screen.getByText('close'));
    await act(async () => {
      await Promise.resolve();
    });
    expect(screen.getByText('open')).toHaveFocus();
  });

  it('honours the initial focus ref and pulls escaped focus back', async () => {
    const user = userEvent.setup();
    render(<TrapHarness withInitial />);
    await user.click(screen.getByText('open'));
    expect(screen.getByText('second')).toHaveFocus();
    act(() => screen.getByText('page').focus());
    expect(screen.getByText('first')).toHaveFocus();
  });

  it('keeps focus on the container when nothing inside is tabbable', () => {
    function Empty() {
      const ref = useRef<HTMLDivElement>(null);
      useFocusTrap(ref, { active: true });
      return <div ref={ref} tabIndex={-1} data-testid="empty" />;
    }
    render(<Empty />);
    const container = screen.getByTestId('empty');
    expect(container).toHaveFocus();
    fireEvent.keyDown(document, { key: 'Tab' });
    expect(container).toHaveFocus();
  });
});

function RovingHarness({ loop = true, dir }: { loop?: boolean; dir?: 'rtl' }) {
  const onKeyDown = useRovingFocus({ orientation: 'horizontal', loop, itemSelector: 'button' });
  return (
    <div role="toolbar" aria-label="tools" onKeyDown={onKeyDown} dir={dir}>
      <button type="button">a</button>
      <button type="button" disabled>
        b
      </button>
      <button type="button">c</button>
      <button type="button">d</button>
    </div>
  );
}

describe('useRovingFocus', () => {
  it('moves with arrows, skips disabled items, wraps and handles Home/End', async () => {
    const user = userEvent.setup();
    render(<RovingHarness />);
    act(() => screen.getByText('a').focus());
    await user.keyboard('{ArrowRight}');
    expect(screen.getByText('c')).toHaveFocus();
    await user.keyboard('{End}');
    expect(screen.getByText('d')).toHaveFocus();
    await user.keyboard('{ArrowRight}');
    expect(screen.getByText('a')).toHaveFocus();
    await user.keyboard('{ArrowLeft}');
    expect(screen.getByText('d')).toHaveFocus();
    await user.keyboard('{Home}');
    expect(screen.getByText('a')).toHaveFocus();
    await user.keyboard('{ArrowDown}');
    expect(screen.getByText('a')).toHaveFocus();
  });

  it('clamps at the ends without loop and flips in RTL', async () => {
    const user = userEvent.setup();
    render(<RovingHarness loop={false} dir="rtl" />);
    act(() => screen.getByText('a').focus());
    await user.keyboard('{ArrowRight}');
    expect(screen.getByText('a')).toHaveFocus();
    await user.keyboard('{ArrowLeft}');
    expect(screen.getByText('c')).toHaveFocus();
    await user.keyboard('{ArrowLeft}{ArrowLeft}{ArrowLeft}');
    expect(screen.getByText('d')).toHaveFocus();
  });
});

describe('useScrollLock', () => {
  it('locks body scrolling with reference counting', () => {
    const first = renderHook(({ active }) => useScrollLock(active), {
      initialProps: { active: true },
    });
    const second = renderHook(() => useScrollLock(true));
    expect(document.body.style.overflow).toBe('hidden');
    first.rerender({ active: false });
    expect(document.body.style.overflow).toBe('hidden');
    second.unmount();
    expect(document.body.style.overflow).toBe('');
    first.unmount();
  });
});

describe('usePresence', () => {
  it('stays mounted until exit animations finish', async () => {
    let resolveAnimation: () => void = () => {};
    const finished = new Promise<void>((resolve) => {
      resolveAnimation = resolve;
    });
    function Harness({ open }: { open: boolean }) {
      const presence = usePresence<HTMLDivElement>(open);
      return presence.isMounted ? (
        <div
          ref={(node) => {
            presence.ref.current = node;
            if (node) {
              node.getAnimations = () => [{ finished } as unknown as Animation];
            }
          }}
          data-state={presence.state}
        >
          content
        </div>
      ) : null;
    }
    const { rerender } = render(<Harness open />);
    expect(screen.getByText('content')).toHaveAttribute('data-state', 'open');
    rerender(<Harness open={false} />);
    expect(screen.getByText('content')).toHaveAttribute('data-state', 'closed');
    await act(async () => {
      resolveAnimation();
      await finished;
    });
    expect(screen.queryByText('content')).not.toBeInTheDocument();
  });

  it('unmounts immediately when there are no animations', () => {
    function Harness({ open }: { open: boolean }) {
      const presence = usePresence<HTMLDivElement>(open);
      return presence.isMounted ? <div ref={presence.ref}>content</div> : null;
    }
    const { rerender } = render(<Harness open={false} />);
    expect(screen.queryByText('content')).not.toBeInTheDocument();
    rerender(<Harness open />);
    expect(screen.getByText('content')).toBeInTheDocument();
    rerender(<Harness open={false} />);
    expect(screen.queryByText('content')).not.toBeInTheDocument();
  });
});

describe('useMediaQuery', () => {
  it('reads and subscribes to matchMedia', () => {
    const listeners = new Set<() => void>();
    let matches = false;
    vi.spyOn(window, 'matchMedia').mockImplementation(
      (query: string) =>
        ({
          get matches() {
            return matches;
          },
          media: query,
          addEventListener: (_: string, listener: () => void) => listeners.add(listener),
          removeEventListener: (_: string, listener: () => void) => listeners.delete(listener),
        }) as unknown as MediaQueryList,
    );
    const { result, unmount } = renderHook(() => useMediaQuery('(min-width: 1px)'));
    expect(result.current).toBe(false);
    matches = true;
    act(() => listeners.forEach((listener) => listener()));
    expect(result.current).toBe(true);
    unmount();
    expect(listeners.size).toBe(0);
    const reduced = renderHook(() => usePrefersReducedMotion());
    expect(reduced.result.current).toBe(true);
  });
});

describe('useTypeahead', () => {
  it('matches prefixes, cycles on repeated characters and resets after a pause', () => {
    vi.useFakeTimers();
    const labels = ['Apple', 'Banana', 'Blueberry', 'Cherry'];
    const { result } = renderHook(() => useTypeahead());
    expect(result.current('b', labels, 0)).toBe(1);
    expect(result.current('l', labels, 1)).toBe(2);
    vi.advanceTimersByTime(600);
    expect(result.current('b', labels, 2)).toBe(1);
    expect(result.current('b', labels, 1)).toBe(2);
    vi.advanceTimersByTime(600);
    expect(result.current('z', labels, 0)).toBe(-1);
    vi.useRealTimers();
  });
});

describe('useResizeObserver', () => {
  it('reports the observed size', () => {
    const onResize = vi.fn();
    function Harness() {
      const ref = useRef<HTMLDivElement>(null);
      useResizeObserver(ref, onResize);
      return <div ref={ref} />;
    }
    render(<Harness />);
    expect(onResize).toHaveBeenCalledTimes(1);
  });
});
