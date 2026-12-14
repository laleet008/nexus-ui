import {
  Children,
  createContext,
  isValidElement,
  useContext,
  useCallback,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  type HTMLAttributes,
  type KeyboardEvent,
  type ReactNode,
  type Ref,
} from 'react';
import { useControllableState } from '../../hooks';
import { CloseIcon } from '../../icons';
import shared from '../../styles/shared.module.css';
import { cx } from '../../utils/cx';
import { useMergedRefs } from '../../utils/refs';
import type { StatusTone } from '../../utils/tones';
import styles from './Tag.module.css';

export type TagVariant = 'subtle' | 'solid' | 'outline';
export type TagSize = 'sm' | 'md' | 'lg';

interface TagGroupContextValue {
  /** Remembers where a tag sat so focus can land on its neighbour once it is gone. */
  prepareRemoval: (tag: HTMLElement) => void;
}

const TagGroupContext = createContext<TagGroupContextValue | null>(null);

const FOCUSABLE = '[data-nx-tag-focus]:not(:disabled)';

export interface TagProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'onChange'> {
  tone?: StatusTone;
  variant?: TagVariant;
  size?: TagSize;
  /** Leading icon or avatar. */
  icon?: ReactNode;
  /** Shows a remove button. Backspace or Delete on the tag also removes it. */
  onRemove?: () => void;
  /** Word read before the tag text on the remove button. */
  removeLabel?: string;
  /** Makes the tag a toggle button (controlled). */
  selected?: boolean;
  /** Makes the tag a toggle button (uncontrolled). */
  defaultSelected?: boolean;
  onSelectedChange?: (selected: boolean) => void;
  disabled?: boolean;
  ref?: Ref<HTMLSpanElement>;
}

/**
 * A compact label people can act on: remove it (filters, recipients) or
 * toggle it (filter chips). For read-only labels use Badge.
 */
export function Tag({
  tone = 'neutral',
  variant = 'subtle',
  size = 'md',
  icon,
  onRemove,
  removeLabel = 'Remove',
  selected: selectedProp,
  defaultSelected,
  onSelectedChange,
  disabled = false,
  className,
  children,
  ref,
  ...props
}: TagProps) {
  const id = useId();
  const labelId = `${id}-label`;
  const removeId = `${id}-remove`;
  const rootRef = useRef<HTMLSpanElement>(null);
  const mergedRef = useMergedRefs(ref, rootRef);
  const group = useContext(TagGroupContext);
  const selectable =
    selectedProp !== undefined || defaultSelected !== undefined || onSelectedChange !== undefined;
  const [selected, setSelected] = useControllableState({
    value: selectedProp,
    defaultValue: defaultSelected ?? false,
    onChange: onSelectedChange,
  });

  const remove = () => {
    if (!onRemove || disabled) return;
    if (rootRef.current) group?.prepareRemoval(rootRef.current);
    onRemove();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === 'Backspace' || event.key === 'Delete') {
      event.preventDefault();
      remove();
    }
  };

  const content = (
    <>
      {icon && (
        <span className={styles.icon} aria-hidden="true">
          {icon}
        </span>
      )}
      <span id={labelId} className={styles.label}>
        {children}
      </span>
    </>
  );

  return (
    <span
      {...props}
      ref={mergedRef}
      className={cx(shared.toned, styles.tag, className)}
      data-tone={tone}
      data-variant={variant}
      data-size={size}
      data-selected={selectable && selected ? '' : undefined}
      data-disabled={disabled ? '' : undefined}
      data-removable={onRemove ? '' : undefined}
    >
      {selectable ? (
        <button
          type="button"
          className={styles.toggle}
          aria-pressed={selected}
          disabled={disabled}
          data-nx-tag-focus=""
          onClick={() => {
            setSelected(!selected);
          }}
          onKeyDown={handleKeyDown}
        >
          {content}
        </button>
      ) : (
        content
      )}
      {onRemove && (
        <button
          type="button"
          id={removeId}
          className={styles.remove}
          aria-labelledby={`${removeId} ${labelId}`}
          disabled={disabled}
          data-nx-tag-focus=""
          onClick={remove}
          onKeyDown={handleKeyDown}
        >
          <span className={shared.srOnly}>{removeLabel}</span>
          <CloseIcon aria-hidden="true" />
        </button>
      )}
    </span>
  );
}

export interface TagGroupProps extends HTMLAttributes<HTMLUListElement> {
  /** Accessible name for the list, e.g. “Active filters”. */
  'aria-label'?: string;
  /** Shown when there are no tags. */
  emptyText?: ReactNode;
  ref?: Ref<HTMLUListElement>;
}

/**
 * A wrapping list of tags. When a tag is removed, focus moves to the next
 * tag (or the previous one, or the list itself) instead of being lost.
 */
export function TagGroup({ emptyText, className, children, ref, ...props }: TagGroupProps) {
  const listRef = useRef<HTMLUListElement>(null);
  const mergedRef = useMergedRefs(ref, listRef);
  const pending = useRef<{ tag: HTMLElement; index: number } | null>(null);
  const items = Children.toArray(children).filter(isValidElement);

  const prepareRemoval = useCallback((tag: HTMLElement) => {
    const list = listRef.current;
    if (!list) return;
    const tags = Array.from(list.querySelectorAll<HTMLElement>(':scope > li > *'));
    pending.current = { tag, index: tags.indexOf(tag) };
  }, []);

  useLayoutEffect(() => {
    const removal = pending.current;
    const list = listRef.current;
    if (!removal || !list) return;
    pending.current = null;
    if (removal.tag.isConnected) return;
    const tags = Array.from(list.querySelectorAll<HTMLElement>(':scope > li > *'));
    const ordered = [...tags.slice(removal.index), ...tags.slice(0, removal.index).reverse()];
    const target = ordered
      .map((tag) => tag.querySelector<HTMLElement>(FOCUSABLE))
      .find((element) => element !== null);
    (target ?? list).focus();
  });

  const context = useMemo(() => ({ prepareRemoval }), [prepareRemoval]);

  return (
    <TagGroupContext value={context}>
      <ul
        {...props}
        ref={mergedRef}
        className={cx(styles.group, className)}
        tabIndex={-1}
        data-empty={items.length === 0 ? '' : undefined}
      >
        {items.map((item, index) => (
          <li key={item.key ?? index} className={styles.item}>
            {item}
          </li>
        ))}
        {items.length === 0 && emptyText !== undefined && (
          <li className={styles.empty}>{emptyText}</li>
        )}
      </ul>
    </TagGroupContext>
  );
}
