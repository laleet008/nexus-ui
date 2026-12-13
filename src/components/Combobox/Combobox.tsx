import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ComponentPropsWithRef,
  type KeyboardEvent,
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
import { Spinner } from '../Spinner';
import { VisuallyHidden } from '../VisuallyHidden';
import styles from './Combobox.module.css';

export type ComboboxFilter = (option: ListboxOption, query: string) => boolean;

export interface ComboboxProps extends Omit<
  ComponentPropsWithRef<'input'>,
  'value' | 'defaultValue' | 'onChange' | 'size' | 'children' | 'type'
> {
  options: readonly ListboxOption[];
  /** Selected value (controlled). With `allowCustomValue` it may be any typed text. */
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (value: string | null) => void;
  /** Text in the input (controlled). */
  inputValue?: string;
  defaultInputValue?: string;
  /** Called as the user types. Use it to fetch options for async search. */
  onInputValueChange?: (inputValue: string) => void;
  /** Custom matching. Pass `null` to show `options` unfiltered (e.g. results from a server). */
  filter?: ComboboxFilter | null;
  /** Accept text that is not one of the options. */
  allowCustomValue?: boolean;
  /** Shows a spinner and "Loading…" while options are fetched. */
  loading?: boolean;
  /** Shown when no options match. */
  emptyMessage?: ReactNode;
  /** Open the list when the input receives focus. */
  openOnFocus?: boolean;
  /** Show a button that clears the value. */
  clearable?: boolean;
  /** Bold the part of each option that matches the query. */
  highlightMatches?: boolean;
  /** Icon or text before the input. */
  startAdornment?: ReactNode;
  renderOption?: (option: ListboxOption, state: OptionRenderState) => ReactNode;
  size?: 'sm' | 'md' | 'lg';
  invalid?: boolean;
  placement?: Placement;
  /** Label of the clear button. */
  clearLabel?: string;
}

/**
 * Text input with a filtered list of suggestions, following the WAI-ARIA
 * combobox pattern with list autocomplete. The first match is highlighted
 * automatically, so Enter picks it.
 */
export function Combobox({
  options,
  value,
  defaultValue = null,
  onValueChange,
  inputValue: inputValueProp,
  defaultInputValue,
  onInputValueChange,
  filter = defaultOptionFilter,
  allowCustomValue = false,
  loading = false,
  emptyMessage = 'No matches',
  openOnFocus = false,
  clearable = true,
  highlightMatches = true,
  startAdornment,
  renderOption,
  size = 'md',
  invalid,
  required,
  disabled,
  readOnly,
  placement,
  clearLabel = 'Clear',
  id,
  className,
  ref,
  onKeyDown,
  onFocus,
  onBlur,
  'aria-describedby': ariaDescribedBy,
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledBy,
  ...props
}: ComboboxProps) {
  const field = useFieldControl({
    id,
    invalid,
    required,
    disabled,
    readOnly,
    describedBy: ariaDescribedBy,
  });
  const [selected, setSelected] = useControllableState<string | null>({
    value,
    defaultValue,
    onChange: onValueChange,
  });
  const labelFor = (selectedValue: string | null) =>
    options.find((option) => option.value === selectedValue)?.label ?? selectedValue ?? '';
  const [inputValue, setInputValue] = useControllableState({
    value: inputValueProp,
    defaultValue: defaultInputValue ?? labelFor(selected),
    onChange: onInputValueChange,
  });
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  // True once the user has typed since the last selection; until then the
  // whole list is shown even though the input contains the selected label.
  const [isQuerying, setIsQuerying] = useState(false);
  const [announcement, setAnnouncement] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const listboxId = useId();
  const labelledBy = ariaLabelledBy ?? field.labelledBy;

  const query = isQuerying ? inputValue : '';
  const visibleOptions = useMemo(
    () => (filter === null ? options : options.filter((option) => filter(option, query))),
    [filter, options, query],
  );

  const popup = useListboxPopup({
    open,
    placement,
    insideRefs: [toggleRef],
    onDismiss: () => {
      commitOrRevert();
      setOpen(false);
    },
  });
  const mergedRef = useMergedRefs<HTMLInputElement>(inputRef, ref);

  // Keep the input text in step with a value changed from outside.
  const lastSelected = useRef(selected);
  useEffect(() => {
    if (lastSelected.current === selected) return;
    lastSelected.current = selected;
    if (!isQuerying) setInputValue(labelFor(selected));
    // labelFor and setInputValue only depend on options and stable setters.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selected]);

  // Announce the number of results while the user types.
  useEffect(() => {
    if (!open || loading || !isQuerying) return undefined;
    const timer = setTimeout(() => {
      const count = visibleOptions.length;
      setAnnouncement(
        count === 0
          ? 'No results.'
          : `${String(count)} ${count === 1 ? 'result' : 'results'} available.`,
      );
    }, 400);
    return () => {
      clearTimeout(timer);
    };
  }, [open, loading, isQuerying, visibleOptions.length]);

  function openList(index: number) {
    if (field.disabled || field.readOnly) return;
    setActiveIndex(index);
    setOpen(true);
  }

  function select(option: ListboxOption) {
    lastSelected.current = option.value;
    setSelected(option.value);
    setInputValue(option.label);
    setIsQuerying(false);
    setOpen(false);
  }

  function selectedVisibleIndex() {
    const index = visibleOptions.findIndex((option) => option.value === selected);
    return index >= 0 ? index : -1;
  }

  /** On blur or outside press: keep typed text if allowed, otherwise restore the selection. */
  function commitOrRevert() {
    if (!isQuerying) return;
    setIsQuerying(false);
    const text = inputValue.trim();
    if (text === '') {
      lastSelected.current = null;
      setSelected(null);
      setInputValue('');
      return;
    }
    const exact = options.find(
      (option) => !option.disabled && option.label.toLowerCase() === text.toLowerCase(),
    );
    if (exact) {
      select(exact);
    } else if (allowCustomValue) {
      lastSelected.current = text;
      setSelected(text);
    } else {
      setInputValue(labelFor(selected));
    }
  }

  function clear() {
    lastSelected.current = null;
    setSelected(null);
    setInputValue('');
    setIsQuerying(false);
    setActiveIndex(-1);
    inputRef.current?.focus();
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    onKeyDown?.(event);
    if (event.defaultPrevented || field.disabled || field.readOnly) return;
    const { key, altKey } = event;

    if (!open) {
      if (key === 'ArrowDown') {
        event.preventDefault();
        openList(altKey ? -1 : Math.max(selectedVisibleIndex(), firstEnabledIndex(visibleOptions)));
      } else if (key === 'ArrowUp') {
        event.preventDefault();
        openList(lastEnabledIndex(visibleOptions));
      } else if (key === 'Escape' && inputValue !== '') {
        event.preventDefault();
        clear();
      } else if (key === 'Enter' && allowCustomValue && isQuerying) {
        commitOrRevert();
      }
      return;
    }

    if (key === 'ArrowUp' && altKey) {
      event.preventDefault();
      const option = visibleOptions[activeIndex];
      if (option && !option.disabled) select(option);
      else setOpen(false);
      return;
    }
    // Home and End move the caret in the text, as in a plain input.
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
        const option = visibleOptions[activeIndex];
        if (option && !option.disabled) {
          event.preventDefault();
          select(option);
        } else if (allowCustomValue) {
          event.preventDefault();
          commitOrRevert();
          setOpen(false);
        }
        break;
      }
      case 'Escape':
        event.preventDefault();
        setOpen(false);
        if (isQuerying) {
          setIsQuerying(false);
          setInputValue(labelFor(selected));
        }
        break;
      case 'Tab':
        commitOrRevert();
        setOpen(false);
        break;
      default:
        break;
    }
  }

  const showClear = clearable && !field.disabled && !field.readOnly && inputValue !== '';

  return (
    <div
      ref={popup.setAnchor}
      className={cx(shared.control, styles.wrapper, className)}
      data-size={size}
      data-invalid={field.invalid || undefined}
      data-disabled={field.disabled || undefined}
      data-readonly={field.readOnly || undefined}
    >
      {startAdornment && (
        <span className={cx(shared.controlAddon, styles.adornment)} aria-hidden="true">
          {startAdornment}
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
        aria-busy={loading || undefined}
        required={field.required}
        disabled={field.disabled}
        readOnly={field.readOnly}
        className={cx(shared.controlInput, styles.input)}
        value={inputValue}
        onChange={(event) => {
          const text = event.target.value;
          setInputValue(text);
          setIsQuerying(true);
          if (text === '' && !open) return;
          const matches =
            filter === null ? options : options.filter((option) => filter(option, text));
          setActiveIndex(text.trim() === '' ? -1 : firstEnabledIndex(matches));
          setOpen(true);
        }}
        onKeyDown={handleKeyDown}
        onFocus={(event) => {
          onFocus?.(event);
          if (openOnFocus && !open) openList(selectedVisibleIndex());
        }}
        onBlur={(event) => {
          onBlur?.(event);
          const next = event.relatedTarget;
          const insidePopup = next instanceof Node && popup.popupRef.current?.contains(next);
          if (insidePopup || next === toggleRef.current) return;
          commitOrRevert();
          setOpen(false);
        }}
      />
      {loading && (
        <span className={cx(shared.controlAddon, styles.adornment)}>
          <Spinner size="sm" label="Loading options" />
        </span>
      )}
      {showClear && (
        <button
          type="button"
          tabIndex={-1}
          className={styles.iconButton}
          aria-label={clearLabel}
          onMouseDown={(event) => {
            event.preventDefault();
          }}
          onClick={clear}
        >
          <CloseIcon aria-hidden="true" />
        </button>
      )}
      <button
        ref={toggleRef}
        type="button"
        tabIndex={-1}
        className={styles.iconButton}
        aria-label="Show options"
        aria-expanded={open}
        aria-controls={open ? listboxId : undefined}
        disabled={field.disabled || field.readOnly}
        data-open={open || undefined}
        onMouseDown={(event) => {
          event.preventDefault();
        }}
        onClick={() => {
          inputRef.current?.focus();
          if (open) setOpen(false);
          else openList(selectedVisibleIndex());
        }}
      >
        <ChevronDownIcon aria-hidden="true" className={styles.chevron} />
      </button>
      {popup.isMounted && (
        <ListboxPopup
          id={listboxId}
          options={visibleOptions}
          activeIndex={open ? activeIndex : -1}
          isSelected={(option) => option.value === selected}
          onActiveIndexChange={setActiveIndex}
          onSelectIndex={(index) => {
            const option = visibleOptions[index];
            if (option) select(option);
          }}
          aria-label={ariaLabel}
          aria-labelledby={labelledBy}
          highlight={highlightMatches ? query : undefined}
          emptyMessage={emptyMessage}
          loading={loading}
          renderOption={renderOption}
          popupRef={popup.setPopup}
          style={popup.floatingStyles}
          state={popup.state}
        />
      )}
      <VisuallyHidden role="status">{announcement}</VisuallyHidden>
    </div>
  );
}
