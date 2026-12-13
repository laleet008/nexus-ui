import {
  useEffect,
  useEffectEvent,
  useId,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type HTMLAttributes,
  type KeyboardEvent,
  type ReactNode,
  type RefObject,
} from 'react';
import { useControllableState } from '../../hooks/useControllableState';
import { SearchIcon } from '../../icons';
import {
  findEnabledIndex,
  firstEnabledIndex,
  getNavigationIndex,
  lastEnabledIndex,
} from '../../primitives/listbox/listNavigation';
import { ModalLayer } from '../../primitives/ModalLayer';
import shared from '../../styles/shared.module.css';
import { cx } from '../../utils/cx';
import { Kbd, useIsApplePlatform } from '../Kbd';
import { VisuallyHidden } from '../VisuallyHidden';
import { fuzzyMatch, splitByIndices, type FuzzyMatch } from './fuzzy';
import styles from './CommandPalette.module.css';

export interface CommandItem {
  id: string;
  label: string;
  description?: string;
  /** Heading the command is listed under. Commands keep the order of their first group. */
  group?: string;
  /** Extra words that find the command, such as synonyms. */
  keywords?: readonly string[];
  icon?: ReactNode;
  /** Shortcut hint, in Kbd `keys` form (e.g. `['mod', 'shift', 'p']`). */
  shortcut?: readonly string[];
  disabled?: boolean;
  /** Keep the palette open after running, for commands that toggle something. */
  keepOpen?: boolean;
  onSelect: () => void;
}

export type CommandFilter = (item: CommandItem, query: string) => FuzzyMatch | null;

/**
 * Fuzzy matches the label; failing that, the description and keywords match
 * with a lower score and without highlighting.
 */
export const defaultCommandFilter: CommandFilter = (item, query) => {
  const label = fuzzyMatch(query, item.label);
  if (label) return label;
  const extra = [item.description ?? '', ...(item.keywords ?? [])]
    .map((text) => fuzzyMatch(query, text))
    .filter((match) => match !== null)
    .sort((a, b) => b.score - a.score)[0];
  return extra ? { score: extra.score / 2, indices: [] } : null;
};

/** True when a keydown matches a shortcut such as `mod+k` or `ctrl+shift+p`. */
export function matchesHotkey(
  event: Pick<globalThis.KeyboardEvent, 'key' | 'metaKey' | 'ctrlKey' | 'altKey' | 'shiftKey'>,
  hotkey: string,
  isApple: boolean,
): boolean {
  const parts = hotkey.toLowerCase().split('+');
  const key = parts.pop();
  const wants = new Set(parts.map((part) => (part === 'mod' ? (isApple ? 'meta' : 'ctrl') : part)));
  return (
    event.key.toLowerCase() === key &&
    event.metaKey === (wants.has('meta') || wants.has('cmd')) &&
    event.ctrlKey === wants.has('ctrl') &&
    event.altKey === (wants.has('alt') || wants.has('option')) &&
    event.shiftKey === wants.has('shift')
  );
}

interface Result {
  item: CommandItem;
  indices: number[];
}

interface ResultGroup {
  name: string;
  results: Result[];
}

function rankResults(
  items: readonly CommandItem[],
  query: string,
  filter: CommandFilter | null,
): ResultGroup[] {
  const searching = filter !== null && query.trim() !== '';
  const groups = new Map<string, { results: (Result & { score: number })[]; best: number }>();
  for (const item of items) {
    const match = searching ? filter(item, query) : { score: 0, indices: [] };
    if (!match) continue;
    const name = item.group ?? '';
    const group = groups.get(name) ?? { results: [], best: -Infinity };
    group.results.push({ item, indices: match.indices, score: match.score });
    group.best = Math.max(group.best, match.score);
    groups.set(name, group);
  }
  const list = [...groups.entries()].map(([name, group]) => ({ name, ...group }));
  if (searching) {
    // Array.prototype.sort is stable, so ties keep their given order.
    for (const group of list) group.results.sort((a, b) => b.score - a.score);
    list.sort((a, b) => b.best - a.best);
  }
  return list.map(({ name, results }) => ({ name, results }));
}

function HighlightedLabel({ text, indices }: { text: string; indices: readonly number[] }) {
  if (indices.length === 0) return <>{text}</>;
  return (
    <>
      {splitByIndices(text, indices).map((part, index) =>
        part.match ? (
          <mark key={index} className={styles.match}>
            {part.text}
          </mark>
        ) : (
          part.text
        ),
      )}
    </>
  );
}

export interface CommandPaletteProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  'children' | 'title' | 'onSelect' | 'role'
> {
  items: readonly CommandItem[];
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** The search text; it resets each time the palette opens. */
  query?: string;
  onQueryChange?: (query: string) => void;
  /** Global shortcut that toggles the palette; `false` turns it off. */
  hotkey?: string | false;
  /** Accessible name of the dialog and its search field. */
  title?: string;
  placeholder?: string;
  emptyMessage?: ReactNode;
  /** Shows a loading row, for commands fetched as the query changes. */
  loading?: boolean;
  loadingMessage?: ReactNode;
  /** Custom matching, or `null` to show `items` as given (already filtered on a server). */
  filter?: CommandFilter | null;
  /** Content under the results; defaults to keyboard hints. */
  footer?: ReactNode;
  /** Element to focus after closing, when there was no trigger. */
  finalFocusRef?: RefObject<HTMLElement | null>;
}

/**
 * A searchable list of commands in a modal dialog, opened with a global
 * shortcut (⌘K / Ctrl+K by default). Follows the WAI-ARIA combobox pattern
 * with an always-visible listbox.
 */
export function CommandPalette({
  items,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  query: queryProp,
  onQueryChange,
  hotkey = 'mod+k',
  title = 'Command palette',
  placeholder = 'Search commands…',
  emptyMessage = 'No matching commands',
  loading = false,
  loadingMessage = 'Loading commands…',
  filter = defaultCommandFilter,
  footer,
  finalFocusRef,
  className,
  ...props
}: CommandPaletteProps) {
  const [open, setOpen] = useControllableState({
    value: openProp,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  });
  const [query, setQuery] = useControllableState({
    value: queryProp,
    defaultValue: '',
    onChange: onQueryChange,
  });
  const [activeId, setActiveId] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const isApple = useIsApplePlatform();
  const baseId = useId();
  const titleId = `${baseId}-title`;
  const listId = `${baseId}-list`;
  const optionId = (index: number) => `${baseId}-option-${String(index)}`;

  const groups = useMemo(() => rankResults(items, query, filter), [items, query, filter]);
  const flat = useMemo(() => groups.flatMap((group) => group.results), [groups]);
  const options = useMemo(() => flat.map((result) => result.item), [flat]);
  const chosen = options.findIndex((item) => item.id === activeId && !item.disabled);
  // Without a chosen command the best (first enabled) result is active.
  const activeIndex = chosen === -1 ? firstEnabledIndex(options) : chosen;

  const toggle = useEffectEvent(() => {
    setOpen(!open);
  });
  useEffect(() => {
    if (hotkey === false) return;
    function handleKeyDown(event: globalThis.KeyboardEvent) {
      if (event.defaultPrevented || !matchesHotkey(event, hotkey as string, isApple)) return;
      event.preventDefault();
      toggle();
    }
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [hotkey, isApple]);

  // Start fresh each time the palette opens.
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) {
      setActiveId(null);
      if (query !== '') setQuery('');
    }
  }

  useEffect(() => {
    if (activeIndex < 0) return;
    const element = document.getElementById(optionId(activeIndex));
    // jsdom has no scrollIntoView.
    if (element && 'scrollIntoView' in element) element.scrollIntoView({ block: 'nearest' });
    // optionId is derived from baseId, which never changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeIndex]);

  function run(index: number) {
    const item = options[index];
    if (!item || item.disabled) return;
    if (!item.keepOpen) setOpen(false);
    item.onSelect();
  }

  function moveTo(index: number) {
    const item = options[index];
    if (item) setActiveId(item.id);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.nativeEvent.isComposing) return;
    switch (event.key) {
      case 'ArrowDown':
      case 'ArrowUp': {
        event.preventDefault();
        const step = event.key === 'ArrowDown' ? 1 : -1;
        const next = findEnabledIndex(options, activeIndex + step, step);
        // Wrap around at either end.
        moveTo(
          next !== -1 ? next : step === 1 ? firstEnabledIndex(options) : lastEnabledIndex(options),
        );
        return;
      }
      case 'PageDown':
      case 'PageUp': {
        const next = getNavigationIndex(event.key, options, activeIndex);
        event.preventDefault();
        if (next !== null) moveTo(next);
        return;
      }
      case 'Enter':
        event.preventDefault();
        run(activeIndex);
        return;
      case 'Escape':
        // The first Escape clears the search; the next closes the palette.
        if (query !== '') {
          event.preventDefault();
          event.stopPropagation();
          setQuery('');
          setActiveId(null);
        }
        return;
    }
  }

  const status = loading
    ? null
    : flat.length === 0
      ? null
      : `${String(flat.length)} ${flat.length === 1 ? 'command' : 'commands'}`;

  return (
    <ModalLayer
      {...props}
      open={open}
      onDismiss={() => {
        setOpen(false);
      }}
      placement="top"
      aria-labelledby={titleId}
      initialFocusRef={inputRef}
      finalFocusRef={finalFocusRef}
      className={cx(styles.palette, className)}
    >
      <VisuallyHidden as="h2" id={titleId}>
        {title}
      </VisuallyHidden>
      <div className={styles.search}>
        <SearchIcon className={styles.searchIcon} aria-hidden="true" />
        <input
          ref={inputRef}
          className={styles.input}
          type="text"
          role="combobox"
          aria-labelledby={titleId}
          aria-expanded="true"
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={activeIndex >= 0 ? optionId(activeIndex) : undefined}
          aria-busy={loading || undefined}
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          placeholder={placeholder}
          value={query}
          onChange={(event: ChangeEvent<HTMLInputElement>) => {
            setQuery(event.target.value);
            setActiveId(null);
          }}
          onKeyDown={handleKeyDown}
        />
        <Kbd keys={['esc']} size="sm" className={styles.escHint} aria-hidden="true" />
      </div>
      <div className={styles.results}>
        <div id={listId} role="listbox" aria-labelledby={titleId} className={styles.listbox}>
          {groups.map((group, groupIndex) => {
            const headingId = `${listId}-group-${String(groupIndex)}`;
            const rows = group.results.map((result) => {
              const index = flat.indexOf(result);
              const { item } = result;
              const id = optionId(index);
              const labelId = `${id}-label`;
              const descriptionId = `${id}-description`;
              return (
                // Keyboard interaction stays in the search field (aria-activedescendant).
                // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/interactive-supports-focus
                <div
                  key={item.id}
                  id={id}
                  role="option"
                  aria-selected={index === activeIndex}
                  aria-disabled={item.disabled || undefined}
                  aria-labelledby={labelId}
                  aria-describedby={item.description ? descriptionId : undefined}
                  data-active={index === activeIndex || undefined}
                  className={cx(shared.option, styles.option)}
                  onMouseDown={(event) => {
                    // Keep focus in the search field.
                    event.preventDefault();
                  }}
                  onMouseMove={() => {
                    if (!item.disabled && index !== activeIndex) moveTo(index);
                  }}
                  onClick={() => {
                    run(index);
                  }}
                >
                  {item.icon && (
                    <span className={styles.icon} aria-hidden="true">
                      {item.icon}
                    </span>
                  )}
                  <span className={styles.text}>
                    <span id={labelId} className={styles.label}>
                      <HighlightedLabel text={item.label} indices={result.indices} />
                    </span>
                    {item.description && (
                      <span id={descriptionId} className={styles.description}>
                        {item.description}
                      </span>
                    )}
                  </span>
                  {item.shortcut && (
                    <Kbd
                      keys={item.shortcut}
                      size="sm"
                      className={styles.shortcut}
                      aria-hidden="true"
                    />
                  )}
                </div>
              );
            });
            if (!group.name)
              return (
                <div key="" role="presentation">
                  {rows}
                </div>
              );
            return (
              <div
                key={group.name}
                role="group"
                aria-labelledby={headingId}
                className={styles.group}
              >
                <div id={headingId} role="presentation" className={styles.groupLabel}>
                  {group.name}
                </div>
                {rows}
              </div>
            );
          })}
        </div>
        <div
          role="status"
          className={cx(flat.length === 0 || loading ? styles.empty : shared.srOnly)}
        >
          {loading ? loadingMessage : flat.length === 0 ? emptyMessage : status}
        </div>
      </div>
      <div className={styles.footer}>
        {footer ?? (
          <ul className={styles.hints} aria-hidden="true">
            <li>
              <Kbd keys={['up']} size="sm" /> <Kbd keys={['down']} size="sm" /> to move
            </li>
            <li>
              <Kbd keys={['enter']} size="sm" /> to run
            </li>
            <li>
              <Kbd keys={['esc']} size="sm" /> to close
            </li>
          </ul>
        )}
      </div>
    </ModalLayer>
  );
}
