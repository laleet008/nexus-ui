import {
  useId,
  useMemo,
  useRef,
  useState,
  type ComponentPropsWithRef,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
} from 'react';
import { useControllableState } from '../../hooks/useControllableState';
import { ChevronDownIcon, CloseIcon } from '../../icons';
import {
  defaultOptionFilter,
  firstEnabledIndex,
  getNavigationIndex,
  getOptionId,
  lastEnabledIndex,
  ListboxPopup,
  useListboxPopup,
  type ListboxOption,
  type OptionRenderState,
} from '../../primitives/listbox';
import type { Placement } from '../../primitives/useFloatingPosition';
import shared from '../../styles/shared.module.css';
import { cx } from '../../utils/cx';
import { useMergedRefs } from '../../utils/refs';
import { useFieldControl } from '../FormField';
import { VisuallyHidden } from '../VisuallyHidden';
import styles from './MultiSelect.module.css';

export interface MultiSelectProps extends Omit<
  ComponentPropsWithRef<'input'>,
  'value' | 'defaultValue' | 'onChange' | 'size' | 'children' | 'type'
> {
  options: readonly ListboxOption[];
  /** Selected values (controlled). */
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
  /** Most options that can be selected. */
  maxSelected?: number;
  /** Collapse chips after this many into "+N more". */
  maxVisibleChips?: number;
  /** Custom matching for the typed query. */
  filter?: (option: ListboxOption, query: string) => boolean;
  emptyMessage?: ReactNode;
  /** Show a button that removes every selection. */
  clearable?: boolean;
  renderOption?: (option: ListboxOption, state: OptionRenderState) => ReactNode;
  size?: 'sm' | 'md' | 'lg';
  invalid?: boolean;
  /** Submits each value under this name. */
  name?: string;
  placement?: Placement;
}

/**
 * Choose several options from a filterable list. Selected options appear as
 * removable chips; the list stays open so people can pick several in a row.
 */
export function MultiSelect({
  options,
  value,
  defaultValue = [],
  onValueChange,
  maxSelected,
  maxVisibleChips,
  filter = defaultOptionFilter,
  emptyMessage = 'No matches',
  clearable = true,
  renderOption,
  size = 'md',
  invalid,
  required,
  disabled,
  name,
  placement,
  placeholder,
  id,
  className,
  ref,
  onKeyDown,
  onBlur,
  'aria-describedby': ariaDescribedBy,
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledBy,
  ...props
}: MultiSelectProps) {
  const summaryId = useId();
  const field = useFieldControl({
    id,
    invalid,
    required,
    disabled,
    describedBy: [summaryId, ariaDescribedBy].filter(Boolean).join(' '),
  });
  const [selected, setSelected] = useControllableState<string[]>({
    value,
    defaultValue,
    onChange: onValueChange,
  });
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [announcement, setAnnouncement] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const listboxId = useId();
  const labelledBy = ariaLabelledBy ?? field.labelledBy;
  const atLimit = maxSelected !== undefined && selected.length >= maxSelected;

  const visibleOptions = useMemo(
    () =>
      options
        .filter((option) => filter(option, query))
        .map((option) =>
          atLimit && !selected.includes(option.value) ? { ...option, disabled: true } : option,
        ),
    [atLimit, filter, options, query, selected],
  );
  const selectedOptions = selected
    .map((selectedValue) => options.find((option) => option.value === selectedValue))
    .filter((option): option is ListboxOption => option !== undefined);

  const popup = useListboxPopup({
    open,
    placement,
    onDismiss: () => {
      setOpen(false);
    },
  });
  const mergedRef = useMergedRefs<HTMLInputElement>(inputRef, ref);

  function openList(index: number) {
    if (field.disabled) return;
    setActiveIndex(index);
    setOpen(true);
  }

  function announce(message: string, nextCount: number) {
    setAnnouncement(`${message} ${String(nextCount)} selected.`);
  }

  function toggle(option: ListboxOption) {
    if (option.disabled) return;
    if (selected.includes(option.value)) {
      const next = selected.filter((item) => item !== option.value);
      setSelected(next);
      announce(`Removed ${option.label}.`, next.length);
    } else {
      const next = [...selected, option.value];
      setSelected(next);
      announce(`Added ${option.label}.`, next.length);
    }
    if (query) {
      setQuery('');
      // The list goes back to every option; keep the toggled one highlighted.
      setActiveIndex(options.findIndex((item) => item.value === option.value));
    }
  }

  function remove(option: ListboxOption) {
    const next = selected.filter((item) => item !== option.value);
    setSelected(next);
    announce(`Removed ${option.label}.`, next.length);
    inputRef.current?.focus();
  }

  function clearAll() {
    setSelected([]);
    setQuery('');
    setAnnouncement('All selections removed.');
    inputRef.current?.focus();
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    onKeyDown?.(event);
    if (event.defaultPrevented || field.disabled) return;
    const { key } = event;

    if (key === 'Backspace' && query === '') {
      const last = selectedOptions[selectedOptions.length - 1];
      if (last) {
        event.preventDefault();
        remove(last);
      }
      return;
    }

    if (!open) {
      if (key === 'ArrowDown') {
        event.preventDefault();
        openList(firstEnabledIndex(visibleOptions));
      } else if (key === 'ArrowUp') {
        event.preventDefault();
        openList(lastEnabledIndex(visibleOptions));
      } else if (key === 'Escape' && query) {
        event.preventDefault();
        setQuery('');
      }
      return;
    }

    if (key !== 'Home' && key !== 'End') {
      const next = getNavigationIndex(key, visibleOptions, activeIndex);
      if (next !== null) {
        event.preventDefault();
        setActiveIndex(next);
        return;
      }
    }
    switch (key) {
      case 'Enter': {
        event.preventDefault();
        const option = visibleOptions[activeIndex];
        if (option) toggle(option);
        break;
      }
      case 'Escape':
        event.preventDefault();
        setOpen(false);
        break;
      case 'Tab':
        setOpen(false);
        setQuery('');
        break;
      default:
        break;
    }
  }

  function handleWrapperMouseDown(event: MouseEvent<HTMLDivElement>) {
    const target = event.target as HTMLElement;
    // React events bubble out of the portalled listbox; only handle presses on the field itself.
    if (!event.currentTarget.contains(target)) return;
    if (field.disabled || target === inputRef.current || target.closest('button')) return;
    event.preventDefault();
    inputRef.current?.focus();
    if (open) setOpen(false);
    else openList(firstEnabledIndex(visibleOptions));
  }

  const hiddenCount =
    maxVisibleChips !== undefined ? Math.max(0, selectedOptions.length - maxVisibleChips) : 0;
  const chips = hiddenCount > 0 ? selectedOptions.slice(0, maxVisibleChips) : selectedOptions;
  const summary =
    selectedOptions.length === 0
      ? 'None selected.'
      : `${String(selectedOptions.length)} selected: ${selectedOptions.map((option) => option.label).join(', ')}.`;

  return (
    // Pointer convenience: clicking the field focuses the input and toggles the list.
    // eslint-disable-next-line jsx-a11y/no-static-element-interactions
    <div
      ref={popup.setAnchor}
      className={cx(shared.control, styles.wrapper, className)}
      data-size={size}
      data-invalid={field.invalid || undefined}
      data-disabled={field.disabled || undefined}
      onMouseDown={handleWrapperMouseDown}
    >
      <div className={styles.values}>
        {chips.map((option) => (
          <span key={option.value} className={styles.chip}>
            <span className={styles.chipLabel}>{option.label}</span>
            {!field.disabled && (
              <button
                type="button"
                tabIndex={-1}
                className={styles.chipRemove}
                aria-label={`Remove ${option.label}`}
                onMouseDown={(event) => {
                  event.preventDefault();
                }}
                onClick={() => {
                  remove(option);
                }}
              >
                <CloseIcon aria-hidden="true" />
              </button>
            )}
          </span>
        ))}
        {hiddenCount > 0 && (
          <span className={cx(styles.chip, styles.more)} aria-hidden="true">
            +{hiddenCount} more
          </span>
        )}
        <input
          {...props}
          ref={mergedRef}
          id={field.id}
          type="text"
          role="combobox"
          autoComplete="off"
          aria-autocomplete="list"
          aria-expanded={open}
          aria-controls={open ? listboxId : undefined}
          aria-activedescendant={
            open && activeIndex >= 0 ? getOptionId(listboxId, activeIndex) : undefined
          }
          aria-label={ariaLabel}
          aria-labelledby={ariaLabel ? undefined : labelledBy}
          aria-describedby={field.describedBy}
          aria-invalid={field.invalid || undefined}
          aria-required={field.required || undefined}
          disabled={field.disabled}
          placeholder={selectedOptions.length === 0 ? placeholder : undefined}
          className={cx(shared.controlInput, styles.input)}
          value={query}
          onChange={(event) => {
            const text = event.target.value;
            setQuery(text);
            const matches = options.filter((option) => filter(option, text));
            setActiveIndex(text.trim() === '' ? -1 : firstEnabledIndex(matches));
            setOpen(true);
          }}
          onKeyDown={handleKeyDown}
          onBlur={(event) => {
            onBlur?.(event);
            const next = event.relatedTarget;
            if (next instanceof Node && popup.popupRef.current?.contains(next)) return;
            setOpen(false);
            setQuery('');
          }}
        />
      </div>
      {clearable && !field.disabled && selectedOptions.length > 0 && (
        <button
          type="button"
          tabIndex={-1}
          className={styles.iconButton}
          aria-label="Remove all"
          onMouseDown={(event) => {
            event.preventDefault();
          }}
          onClick={clearAll}
        >
          <CloseIcon aria-hidden="true" />
        </button>
      )}
      <ChevronDownIcon
        className={styles.chevron}
        aria-hidden="true"
        data-open={open || undefined}
      />
      {name &&
        selected.map((selectedValue) => (
          <input key={selectedValue} type="hidden" name={name} value={selectedValue} />
        ))}
      <VisuallyHidden id={summaryId}>{summary}</VisuallyHidden>
      <VisuallyHidden role="status">{announcement}</VisuallyHidden>
      {popup.isMounted && (
        <ListboxPopup
          id={listboxId}
          multiple
          options={visibleOptions}
          activeIndex={open ? activeIndex : -1}
          isSelected={(option) => selected.includes(option.value)}
          onActiveIndexChange={setActiveIndex}
          onSelectIndex={(index) => {
            const option = visibleOptions[index];
            if (option) toggle(option);
          }}
          aria-label={ariaLabel}
          aria-labelledby={labelledBy}
          highlight={query}
          emptyMessage={emptyMessage}
          renderOption={renderOption}
          footer={
            maxSelected !== undefined ? (
              <p className={styles.limit}>
                {String(selected.length)} of {String(maxSelected)} selected
                {atLimit ? ': remove one to choose another.' : ''}
              </p>
            ) : undefined
          }
          popupRef={popup.setPopup}
          style={popup.floatingStyles}
          state={popup.state}
        />
      )}
    </div>
  );
}
