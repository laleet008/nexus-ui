import {
  useCallback,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  type ButtonHTMLAttributes,
  type HTMLAttributes,
  type KeyboardEvent,
  type ReactNode,
  type Ref,
} from 'react';
import { useControllableState } from '../../hooks/useControllableState';
import { useRovingFocus } from '../../hooks/useRovingFocus';
import { createStrictContext } from '../../utils/context';
import { cx } from '../../utils/cx';
import { useMergedRefs } from '../../utils/refs';
import styles from './Tabs.module.css';

export type TabsVariant = 'line' | 'enclosed' | 'pills';
export type TabsSize = 'sm' | 'md' | 'lg';
export type TabsOrientation = 'horizontal' | 'vertical';

interface TabsContextValue {
  value: string | undefined;
  select: (value: string) => void;
  orientation: TabsOrientation;
  activation: 'automatic' | 'manual';
  variant: TabsVariant;
  size: TabsSize;
  fitted: boolean;
  keepMounted: boolean;
  tabId: (value: string) => string;
  panelId: (value: string) => string;
}

const [TabsContext, useTabsContext] = createStrictContext<TabsContextValue>('Tabs');

/** Turns a value into something safe inside an id attribute. */
function idPart(value: string): string {
  return value.replace(/[^\w-]/g, (char) => `_${char.charCodeAt(0).toString(16)}`);
}

export interface TabsProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  'defaultValue' | 'onChange'
> {
  /** Value of the selected tab. */
  value?: string;
  /** Selected tab when uncontrolled; defaults to the first enabled tab. */
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  orientation?: TabsOrientation;
  /**
   * `automatic` selects a tab as soon as it receives focus; `manual` waits for
   * Enter or Space, for panels that are slow to render.
   */
  activation?: 'automatic' | 'manual';
  variant?: TabsVariant;
  size?: TabsSize;
  /** Stretch tabs to fill the list. */
  fitted?: boolean;
  /** Keep hidden panels in the DOM, preserving their state. */
  keepMounted?: boolean;
  ref?: Ref<HTMLDivElement>;
  children: ReactNode;
}

/** Layered sections of content shown one at a time, following the WAI-ARIA tabs pattern. */
export function Tabs({
  value: valueProp,
  defaultValue,
  onValueChange,
  orientation = 'horizontal',
  activation = 'automatic',
  variant = 'line',
  size = 'md',
  fitted = false,
  keepMounted = false,
  className,
  children,
  ...props
}: TabsProps) {
  const [value, setValue] = useControllableState<string | undefined>({
    value: valueProp,
    defaultValue,
    onChange: (next) => {
      if (next !== undefined) onValueChange?.(next);
    },
  });
  const baseId = useId();

  const context = useMemo<TabsContextValue>(
    () => ({
      value,
      select: setValue,
      orientation,
      activation,
      variant,
      size,
      fitted,
      keepMounted,
      tabId: (tab) => `${baseId}-tab-${idPart(tab)}`,
      panelId: (tab) => `${baseId}-panel-${idPart(tab)}`,
    }),
    [value, setValue, orientation, activation, variant, size, fitted, keepMounted, baseId],
  );

  return (
    <TabsContext.Provider value={context}>
      <div
        {...props}
        className={cx(styles.tabs, className)}
        data-orientation={orientation}
        data-variant={variant}
      >
        {children}
      </div>
    </TabsContext.Provider>
  );
}

const TAB_SELECTOR = '[role="tab"]';

export interface TabListProps extends HTMLAttributes<HTMLDivElement> {
  ref?: Ref<HTMLDivElement>;
  children: ReactNode;
}

/** The row (or column) of tabs. Name it with `aria-label` or `aria-labelledby`. */
export function TabList({ className, onKeyDown, ref, children, ...props }: TabListProps) {
  const tabs = useTabsContext();
  const listRef = useRef<HTMLDivElement>(null);
  const mergedRef = useMergedRefs(listRef, ref);
  const { select, activation, value } = tabs;

  const onNavigate = useCallback(
    (element: HTMLElement) => {
      const next = element.dataset.value;
      if (activation === 'automatic' && next !== undefined) select(next);
    },
    [activation, select],
  );
  const handleRoving = useRovingFocus({
    orientation: tabs.orientation,
    itemSelector: TAB_SELECTOR,
    onNavigate,
  });

  // Without a selection, select the first enabled tab so one is always tabbable.
  useLayoutEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const tabElements = Array.from(list.querySelectorAll<HTMLElement>(TAB_SELECTOR));
    if (tabElements.some((tab) => tab.dataset.value === value)) return;
    const first = tabElements.find((tab) => tab.getAttribute('aria-disabled') !== 'true');
    if (first?.dataset.value !== undefined) select(first.dataset.value);
  }, [value, select]);

  // Keep the selected tab visible when the list scrolls.
  useLayoutEffect(() => {
    const selected = listRef.current?.querySelector<HTMLElement>('[aria-selected="true"]');
    if (selected && 'scrollIntoView' in selected) {
      selected.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    }
  }, [value]);

  return (
    // Focus lives on the tabs; the list only delegates arrow keys.
    // eslint-disable-next-line jsx-a11y/interactive-supports-focus
    <div
      {...props}
      ref={mergedRef}
      role="tablist"
      aria-orientation={tabs.orientation}
      className={cx(styles.list, className)}
      data-orientation={tabs.orientation}
      data-variant={tabs.variant}
      data-size={tabs.size}
      data-fitted={tabs.fitted || undefined}
      onKeyDown={(event: KeyboardEvent<HTMLDivElement>) => {
        onKeyDown?.(event);
        if (!event.defaultPrevented) handleRoving(event);
      }}
    >
      {children}
    </div>
  );
}

export interface TabProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'value'> {
  value: string;
  /** Icon before the label. */
  icon?: ReactNode;
  /** Extra content after the label, such as a count Badge. */
  badge?: ReactNode;
  ref?: Ref<HTMLButtonElement>;
  children: ReactNode;
}

/**
 * One tab. With manual activation, Enter and Space select it through the
 * native button click. Arrow keys skip disabled tabs.
 */
export function Tab({
  value,
  icon,
  badge,
  disabled = false,
  className,
  onClick,
  children,
  ...props
}: TabProps) {
  const tabs = useTabsContext();
  const selected = tabs.value === value;
  return (
    <button
      {...props}
      type="button"
      role="tab"
      id={tabs.tabId(value)}
      aria-selected={selected}
      aria-controls={tabs.panelId(value)}
      aria-disabled={disabled || undefined}
      tabIndex={selected ? 0 : -1}
      data-value={value}
      className={cx(styles.tab, className)}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented && !disabled) tabs.select(value);
      }}
    >
      {icon && (
        <span className={styles.icon} aria-hidden="true">
          {icon}
        </span>
      )}
      <span className={styles.label}>{children}</span>
      {/* The space keeps the badge a separate word in the tab's name; flex layout hides it. */}
      {badge !== undefined && <> {badge}</>}
    </button>
  );
}

export interface TabPanelProps extends HTMLAttributes<HTMLDivElement> {
  value: string;
  /** Keep this panel in the DOM while hidden (overrides the Tabs setting). */
  keepMounted?: boolean;
  ref?: Ref<HTMLDivElement>;
  children: ReactNode;
}

/** Content for one tab. It is focusable so keyboard users can reach text-only panels. */
export function TabPanel({ value, keepMounted, className, children, ...props }: TabPanelProps) {
  const tabs = useTabsContext();
  const selected = tabs.value === value;
  const mounted = selected || (keepMounted ?? tabs.keepMounted);
  return (
    <div
      {...props}
      role="tabpanel"
      id={tabs.panelId(value)}
      aria-labelledby={tabs.tabId(value)}
      tabIndex={0}
      hidden={!selected}
      className={cx(styles.panel, className)}
      data-orientation={tabs.orientation}
    >
      {mounted && children}
    </div>
  );
}
