import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useEffectEvent,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import { usePresence } from '../../hooks/usePresence';
import { CloseIcon } from '../../icons';
import { Portal } from '../../primitives/Portal';
import shared from '../../styles/shared.module.css';
import { cx } from '../../utils/cx';
import { focusElement } from '../../utils/dom';
import { TONE_LABELS, toneIcon, type StatusTone } from '../../utils/tones';
import { Spinner } from '../Spinner';
import styles from './Toast.module.css';

export type ToastPlacement =
  'top-start' | 'top-center' | 'top-end' | 'bottom-start' | 'bottom-center' | 'bottom-end';

export interface ToastAction {
  label: string;
  onClick: () => void;
}

export interface ToastOptions {
  /** Reuse an id to replace an existing toast. */
  id?: string;
  title: ReactNode;
  description?: ReactNode;
  tone?: StatusTone;
  /** Milliseconds before it hides; `Infinity` keeps it until dismissed. */
  duration?: number;
  /** One action, such as Undo. Toasts with an action stay until dismissed by default. */
  action?: ToastAction;
  /** Show a spinner instead of the tone icon. */
  loading?: boolean;
  /** Plain text announced to screen readers; defaults to the title and description when they are strings. */
  announcement?: string;
  onDismiss?: () => void;
}

interface ToastRecord extends ToastOptions {
  id: string;
  open: boolean;
  /** Bumps on update so timers restart. */
  version: number;
}

export interface ToastApi {
  show: (options: ToastOptions) => string;
  success: (title: ReactNode, options?: Omit<ToastOptions, 'title' | 'tone'>) => string;
  error: (title: ReactNode, options?: Omit<ToastOptions, 'title' | 'tone'>) => string;
  update: (id: string, options: Partial<ToastOptions>) => void;
  /** Hides one toast, or all of them without an id. */
  dismiss: (id?: string) => void;
  /** Shows a loading toast that turns into success or error when the promise settles. */
  promise: <T>(
    promise: Promise<T>,
    messages: {
      loading: ReactNode;
      success: ReactNode | ((value: T) => ReactNode);
      error: ReactNode | ((reason: unknown) => ReactNode);
    },
  ) => Promise<T>;
}

const ToastContext = createContext<ToastApi | null>(null);

/** Shows toasts from anywhere inside ToastProvider. */
export function useToast(): ToastApi {
  const api = useContext(ToastContext);
  if (!api) throw new Error('useToast must be used inside <ToastProvider>.');
  return api;
}

export interface ToastProviderProps {
  children: ReactNode;
  placement?: ToastPlacement;
  /** Default time on screen, in milliseconds. */
  duration?: number;
  /** Most toasts shown at once; older ones are dismissed. */
  max?: number;
  /** Name of the notifications region. */
  label?: string;
  /** Key that moves focus to the toasts. */
  hotkey?: string;
  dismissLabel?: string;
}

let counter = 0;

function textOf(node: ReactNode): string {
  return typeof node === 'string' || typeof node === 'number' ? String(node) : '';
}

/**
 * Holds and shows toasts: brief, non-blocking messages about the result of an
 * action. Place it once near the root of the app.
 */
export function ToastProvider({
  children,
  placement = 'bottom-end',
  duration = 5000,
  max = 3,
  label = 'Notifications',
  hotkey = 'F8',
  dismissLabel = 'Dismiss notification',
}: ToastProviderProps) {
  const [toasts, setToasts] = useState<ToastRecord[]>([]);
  // The source of truth, so consecutive calls see each other's changes.
  const store = useRef<ToastRecord[]>([]);
  const commit = useCallback((next: ToastRecord[]) => {
    store.current = next;
    setToasts(next);
  }, []);
  const [announcement, setAnnouncement] = useState({ text: '', channel: 'polite', count: 0 });
  const [paused, setPaused] = useState(false);
  const viewportRef = useRef<HTMLElement>(null);
  const returnFocus = useRef<HTMLElement | null>(null);

  const announce = useCallback((options: ToastOptions) => {
    const text =
      options.announcement ??
      [
        options.tone && options.tone !== 'neutral' ? `${TONE_LABELS[options.tone]}:` : '',
        textOf(options.title),
        textOf(options.description),
      ]
        .filter(Boolean)
        .join(' ');
    if (!text) return;
    const channel = options.tone === 'danger' ? 'assertive' : 'polite';
    // The count keys the text node, so a repeated message is inserted again and re-announced.
    setAnnouncement((current) => ({ text, channel, count: current.count + 1 }));
  }, []);

  const api = useMemo<ToastApi>(() => {
    const dismiss = (id?: string) => {
      commit(
        store.current.map((toast) =>
          id === undefined || toast.id === id ? { ...toast, open: false } : toast,
        ),
      );
    };
    const show = (options: ToastOptions) => {
      counter += 1;
      const id = options.id ?? `nx-toast-${String(counter)}`;
      const current = store.current;
      const existing = current.find((toast) => toast.id === id);
      const record: ToastRecord = {
        ...options,
        id,
        open: true,
        version: (existing?.version ?? 0) + 1,
      };
      const next = existing
        ? current.map((toast) => (toast.id === id ? record : toast))
        : [...current, record];
      const open = next.filter((toast) => toast.open);
      const overflow = new Set(
        open.slice(0, Math.max(open.length - max, 0)).map((toast) => toast.id),
      );
      commit(next.map((toast) => (overflow.has(toast.id) ? { ...toast, open: false } : toast)));
      announce(options);
      return id;
    };
    const update = (id: string, options: Partial<ToastOptions>) => {
      const existing = store.current.find((toast) => toast.id === id);
      if (!existing) return;
      const merged: ToastRecord = { ...existing, ...options, version: existing.version + 1 };
      commit(store.current.map((toast) => (toast.id === id ? merged : toast)));
      announce(merged);
    };
    return {
      show,
      success: (title, options) => show({ ...options, title, tone: 'success' }),
      error: (title, options) => show({ ...options, title, tone: 'danger' }),
      update,
      dismiss,
      promise: (promise, messages) => {
        const id = show({ title: messages.loading, loading: true, duration: Infinity });
        promise.then(
          (value) => {
            const title =
              typeof messages.success === 'function' ? messages.success(value) : messages.success;
            update(id, { title, tone: 'success', loading: false, duration: undefined });
          },
          (reason: unknown) => {
            const title =
              typeof messages.error === 'function' ? messages.error(reason) : messages.error;
            update(id, { title, tone: 'danger', loading: false, duration: undefined });
          },
        );
        return promise;
      },
    };
  }, [announce, commit, max]);

  const onHotkey = useEffectEvent((event: globalThis.KeyboardEvent) => {
    if (event.key !== hotkey || toasts.every((toast) => !toast.open)) return;
    event.preventDefault();
    returnFocus.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    focusElement(
      viewportRef.current?.querySelector<HTMLElement>('[data-toast]') ?? viewportRef.current,
    );
  });
  useEffect(() => {
    document.addEventListener('keydown', onHotkey);
    return () => {
      document.removeEventListener('keydown', onHotkey);
    };
  }, []);

  // Timers also stop while the page is in the background.
  useEffect(() => {
    const handleVisibility = () => {
      setPaused(document.visibilityState === 'hidden');
    };
    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, []);

  const remove = useCallback(
    (id: string) => {
      commit(store.current.filter((toast) => toast.id !== id));
    },
    [commit],
  );

  const [side, align] = placement.split('-') as ['top' | 'bottom', 'start' | 'center' | 'end'];

  return (
    <ToastContext.Provider value={api}>
      {children}
      <Portal>
        {/* Pointer and focus listeners only pause the timers. */}
        {/* eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions */}
        <section
          ref={viewportRef}
          aria-label={`${label} (${hotkey})`}
          tabIndex={-1}
          className={styles.viewport}
          data-side={side}
          data-align={align}
          onPointerEnter={() => {
            setPaused(true);
          }}
          onPointerLeave={() => {
            setPaused(false);
          }}
          onFocus={() => {
            setPaused(true);
          }}
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget)) setPaused(false);
          }}
        >
          <ol className={styles.list}>
            {toasts.map((toast) => (
              <ToastItem
                key={toast.id}
                toast={toast}
                defaultDuration={duration}
                paused={paused}
                dismissLabel={dismissLabel}
                onDismiss={() => {
                  toast.onDismiss?.();
                  api.dismiss(toast.id);
                }}
                onRemoved={() => {
                  remove(toast.id);
                }}
                onEscape={(element) => {
                  const items = Array.from(
                    viewportRef.current?.querySelectorAll<HTMLElement>('[data-toast]') ?? [],
                  ).filter((item) => item !== element);
                  focusElement(items[0] ?? returnFocus.current);
                }}
              />
            ))}
          </ol>
          {/* Always mounted, so screen readers are listening before a message arrives. */}
          <div className={shared.srOnly} role="status" aria-live="polite">
            {announcement.channel === 'polite' && (
              <span key={announcement.count}>{announcement.text}</span>
            )}
          </div>
          <div className={shared.srOnly} role="alert" aria-live="assertive">
            {announcement.channel === 'assertive' && (
              <span key={announcement.count}>{announcement.text}</span>
            )}
          </div>
        </section>
      </Portal>
    </ToastContext.Provider>
  );
}

interface ToastItemProps {
  toast: ToastRecord;
  defaultDuration: number;
  paused: boolean;
  dismissLabel: string;
  onDismiss: () => void;
  onRemoved: () => void;
  /** Called before an Escape dismissal so focus can move on. */
  onEscape: (element: HTMLElement) => void;
}

function ToastItem({
  toast,
  defaultDuration,
  paused,
  dismissLabel,
  onDismiss,
  onRemoved,
  onEscape,
}: ToastItemProps) {
  const presence = usePresence<HTMLLIElement>(toast.open);
  const tone = toast.tone ?? 'neutral';
  // Toasts with an action wait for the person, so the action is not missed.
  const duration = toast.duration ?? (toast.action ? Infinity : defaultDuration);
  const remaining = useRef(duration);
  const dismiss = useEffectEvent(onDismiss);
  const removed = useEffectEvent(onRemoved);

  useEffect(() => {
    remaining.current = duration;
  }, [duration, toast.version]);

  useEffect(() => {
    if (!toast.open || paused || toast.loading || !Number.isFinite(remaining.current)) return;
    const started = Date.now();
    const timer = setTimeout(() => {
      dismiss();
    }, remaining.current);
    return () => {
      clearTimeout(timer);
      remaining.current -= Date.now() - started;
    };
  }, [toast.open, paused, toast.loading, toast.version, duration]);

  useEffect(() => {
    if (!presence.isMounted) removed();
  }, [presence.isMounted]);

  if (!presence.isMounted) return null;

  return (
    // Escape inside a focused toast dismisses it.
    // eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions
    <li
      ref={presence.ref}
      tabIndex={-1}
      data-toast=""
      data-state={presence.state}
      data-tone={tone}
      className={cx(shared.toned, styles.toast)}
      onKeyDown={(event: KeyboardEvent<HTMLLIElement>) => {
        if (event.key !== 'Escape') return;
        event.preventDefault();
        event.stopPropagation();
        onEscape(event.currentTarget);
        onDismiss();
      }}
    >
      <span className={styles.icon} aria-hidden="true">
        {toast.loading ? <Spinner size="sm" decorative tone="current" /> : toneIcon(tone)}
      </span>
      <div className={styles.body}>
        <p className={styles.title}>{toast.title}</p>
        {toast.description && <p className={styles.description}>{toast.description}</p>}
      </div>
      {toast.action && (
        <button
          type="button"
          className={styles.action}
          onClick={() => {
            toast.action?.onClick();
            onDismiss();
          }}
        >
          {toast.action.label}
        </button>
      )}
      <button
        type="button"
        className={styles.dismiss}
        aria-label={dismissLabel}
        onClick={onDismiss}
      >
        <CloseIcon aria-hidden="true" />
      </button>
    </li>
  );
}
