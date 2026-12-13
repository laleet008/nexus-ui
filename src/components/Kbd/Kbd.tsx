import { Fragment, useSyncExternalStore, type ComponentPropsWithRef, type ReactNode } from 'react';
import { cx } from '../../utils/cx';
import styles from './Kbd.module.css';

const subscribe = () => () => {};

/** True on macOS and iOS, where the primary modifier is Command. */
export function useIsApplePlatform(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => /mac|iphone|ipad|ipod/i.test(navigator.userAgent),
    () => false,
  );
}

const MOD_KEYS = {
  apple: { symbol: '⌘', name: 'Command' },
  other: { symbol: 'Ctrl', name: 'Control' },
};

const KEY_LABELS: Record<string, { symbol: string; name: string }> = {
  cmd: { symbol: '⌘', name: 'Command' },
  ctrl: { symbol: 'Ctrl', name: 'Control' },
  alt: { symbol: '⌥', name: 'Option' },
  shift: { symbol: '⇧', name: 'Shift' },
  enter: { symbol: '↵', name: 'Enter' },
  esc: { symbol: 'Esc', name: 'Escape' },
  tab: { symbol: 'Tab', name: 'Tab' },
  space: { symbol: 'Space', name: 'Space' },
  backspace: { symbol: '⌫', name: 'Backspace' },
  up: { symbol: '↑', name: 'Up arrow' },
  down: { symbol: '↓', name: 'Down arrow' },
  left: { symbol: '←', name: 'Left arrow' },
  right: { symbol: '→', name: 'Right arrow' },
};

export type KbdSize = 'sm' | 'md';

export interface KbdProps extends Omit<ComponentPropsWithRef<'kbd'>, 'children'> {
  /**
   * Keys in the shortcut. Named keys (shift, alt, ctrl, enter, esc, up, down …)
   * render as symbols with a spoken name; `mod` is ⌘ on Apple platforms and Ctrl
   * elsewhere. Anything else renders as typed.
   */
  keys?: readonly string[];
  /** Free content, used when `keys` is not given. */
  children?: ReactNode;
  size?: KbdSize;
  /** Separator shown between keys. */
  separator?: string;
}

function KeyCap({ value, size }: { value: string; size: KbdSize }) {
  const isApple = useIsApplePlatform();
  const lower = value.toLowerCase();
  const known = lower === 'mod' ? MOD_KEYS[isApple ? 'apple' : 'other'] : KEY_LABELS[lower];
  return (
    <kbd className={styles.key} data-size={size}>
      {known ? (
        <abbr className={styles.abbr} title={known.name}>
          {known.symbol}
        </abbr>
      ) : value.length === 1 ? (
        value.toUpperCase()
      ) : (
        value
      )}
    </kbd>
  );
}

/**
 * Displays a keyboard key or shortcut. Multi-key shortcuts render as nested
 * `<kbd>` elements, the HTML convention for key combinations.
 */
export function Kbd({
  keys,
  children,
  size = 'md',
  separator = '+',
  className,
  ...props
}: KbdProps) {
  if (!keys) {
    return (
      <kbd className={cx(styles.key, className)} data-size={size} {...props}>
        {children}
      </kbd>
    );
  }
  return (
    <kbd className={cx(styles.combo, className)} {...props}>
      {keys.map((key, index) => (
        <Fragment key={`${key}-${String(index)}`}>
          {index > 0 && (
            <span className={styles.separator} aria-hidden="true">
              {separator}
            </span>
          )}
          <KeyCap value={key} size={size} />
        </Fragment>
      ))}
    </kbd>
  );
}
