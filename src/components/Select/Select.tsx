import {
  useId,
  useRef,
  useState,
  type ComponentPropsWithRef,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import { useControllableState } from '../../hooks/useControllableState';
import { useTypeahead } from '../../hooks/useTypeahead';
import { ChevronDownIcon } from '../../icons';
import {
  firstEnabledIndex,
  getNavigationIndex,
  getOptionId,
  ListboxPopup,
  useListboxPopup,
  type ListboxOption,
  type OptionRenderState,
} from '../../primitives/listbox';
import type { Placement } from '../../primitives/useFloatingPosition';
import shared from '../../styles/shared.module.css';
import { cx } from '../../utils/cx';
import { isPrintableKey } from '../../utils/keyboard';
import { useMergedRefs } from '../../utils/refs';
import { useFieldControl } from '../FormField';
import styles from './Select.module.css';

export interface SelectProps extends Omit<
  ComponentPropsWithRef<'button'>,
  'value' | 'defaultValue' | 'onChange' | 'children' | 'type'
> {
  options: readonly ListboxOption[];
  /** Selected value (controlled). `null` means nothing is selected. */
  value?: string | null;
  /** Initially selected value (uncontrolled). */
  defaultValue?: string | null;
  onValueChange?: (value: string | null) => void;
  /** Open state (controlled). */
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Text shown when nothing is selected. */
  placeholder?: string;
  size?: 'sm' | 'md' | 'lg';
  invalid?: boolean;
  required?: boolean;
  /** Submits the value with a form under this name. */
  name?: string;
  /** Custom rendering of the selected option inside the trigger. */
  renderValue?: (option: ListboxOption) => ReactNode;
  renderOption?: (option: ListboxOption, state: OptionRenderState) => ReactNode;
  placement?: Placement;
  /** Shown in the popup when `options` is empty. */
  emptyMessage?: ReactNode;
  /** Take the full width of the container. */
  fullWidth?: boolean;
}

const TYPEAHEAD_WINDOW = 500;

/**
 * Pick one option from a list. Follows the WAI-ARIA select-only combobox
 * pattern: focus stays on the trigger and arrows move through the options.
 */
export function Select({
  options,
  value,
  defaultValue = null,
  onValueChange,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  placeholder = 'Select an option',
  size = 'md',
  invalid,
  required,
  disabled,
  name,
  renderValue,
  renderOption,
  placement,
  emptyMessage,
  fullWidth = true,
  id,
  className,
  ref,
  onKeyDown,
  onClick,
  onBlur,
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledBy,
  'aria-describedby': ariaDescribedBy,
  ...props
}: SelectProps) {
  const field = useFieldControl({ id, invalid, required, disabled, describedBy: ariaDescribedBy });
  const [selected, setSelected] = useControllableState<string | null>({
    value,
    defaultValue,
    onChange: onValueChange,
  });
  const [open, setOpen] = useControllableState({
    value: openProp,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  });
  const [activeIndex, setActiveIndex] = useState(-1);
  const lastTypedAt = useRef(0);
  const typeahead = useTypeahead();
  const listboxId = useId();
  const triggerRef = useRef<HTMLButtonElement>(null);

  const selectedIndex = options.findIndex((option) => option.value === selected);
  const selectedOption = options[selectedIndex];
  const labelledBy = ariaLabelledBy ?? field.labelledBy;

  const popup = useListboxPopup({
    open,
    placement,
    onDismiss: () => {
      setOpen(false);
    },
  });
  const mergedRef = useMergedRefs<HTMLButtonElement>(triggerRef, ref, popup.setAnchor);

  function openAt(index: number) {
    setActiveIndex(index);
    setOpen(true);
  }

  function selectIndex(index: number) {
    const option = options[index];
    if (!option || option.disabled) return;
    setSelected(option.value);
    setOpen(false);
    triggerRef.current?.focus();
  }

  function initialIndex() {
    return selectedIndex >= 0 && !options[selectedIndex]?.disabled
      ? selectedIndex
      : firstEnabledIndex(options);
  }

  function runTypeahead(character: string) {
    lastTypedAt.current = Date.now();
    const labels = options.map((option) => (option.disabled ? '' : option.label));
    const start = open ? activeIndex : selectedIndex;
    const match = typeahead(character, labels, start);
    if (match === -1) return;
    if (open) setActiveIndex(match);
    else openAt(match);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    onKeyDown?.(event);
    if (event.defaultPrevented || field.disabled) return;
    const { key, altKey } = event;
    const isTyping = Date.now() - lastTypedAt.current < TYPEAHEAD_WINDOW;

    if (!open) {
      if (key === 'ArrowDown' || key === 'ArrowUp' || key === 'Enter' || key === ' ') {
        event.preventDefault();
        if (key === ' ' && isTyping) {
          runTypeahead(' ');
          return;
        }
        openAt(initialIndex());
      } else if (key === 'Home' || key === 'End') {
        event.preventDefault();
        const index = getNavigationIndex(key, options, -1);
        openAt(index ?? -1);
      } else if (isPrintableKey(event)) {
        event.preventDefault();
        runTypeahead(key);
      }
      return;
    }

    if (key === 'ArrowUp' && altKey) {
      event.preventDefault();
      selectIndex(activeIndex);
      return;
    }
    const next = getNavigationIndex(key, options, activeIndex);
    if (next !== null) {
      event.preventDefault();
      setActiveIndex(next);
      return;
    }
    switch (key) {
      case 'Enter':
        event.preventDefault();
        selectIndex(activeIndex);
        break;
      case ' ':
        event.preventDefault();
        if (isTyping) runTypeahead(' ');
        else selectIndex(activeIndex);
        break;
      case 'Escape':
        event.preventDefault();
        setOpen(false);
        break;
      case 'Tab':
        // Leaving the field commits the highlighted option, as a native select does.
        if (activeIndex >= 0) selectIndex(activeIndex);
        setOpen(false);
        break;
      default:
        if (isPrintableKey(event)) {
          event.preventDefault();
          runTypeahead(key);
        }
    }
  }

  return (
    <>
      <button
        {...props}
        ref={mergedRef}
        id={field.id}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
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
        className={cx(shared.control, styles.trigger, className)}
        data-size={size}
        data-invalid={field.invalid || undefined}
        data-disabled={field.disabled || undefined}
        data-placeholder={selectedOption ? undefined : ''}
        data-full-width={fullWidth || undefined}
        data-open={open || undefined}
        onKeyDown={handleKeyDown}
        onClick={(event) => {
          onClick?.(event);
          if (event.defaultPrevented) return;
          if (open) setOpen(false);
          else openAt(initialIndex());
        }}
        onBlur={(event) => {
          onBlur?.(event);
          const next = event.relatedTarget;
          if (open && !(next instanceof Node && popup.popupRef.current?.contains(next)))
            setOpen(false);
        }}
      >
        <span className={styles.value}>
          {selectedOption ? (
            renderValue ? (
              renderValue(selectedOption)
            ) : (
              <>
                {selectedOption.icon && (
                  <span className={styles.icon} aria-hidden="true">
                    {selectedOption.icon}
                  </span>
                )}
                <span className={styles.text}>{selectedOption.label}</span>
              </>
            )
          ) : (
            <span className={styles.text}>{placeholder}</span>
          )}
        </span>
        <ChevronDownIcon className={styles.chevron} aria-hidden="true" />
      </button>
      {name && <input type="hidden" name={name} value={selected ?? ''} />}
      {popup.isMounted && (
        <ListboxPopup
          id={listboxId}
          options={options}
          activeIndex={open ? activeIndex : -1}
          isSelected={(option) => option.value === selected}
          onActiveIndexChange={setActiveIndex}
          onSelectIndex={selectIndex}
          aria-label={ariaLabel}
          aria-labelledby={labelledBy}
          emptyMessage={emptyMessage}
          renderOption={renderOption}
          popupRef={popup.setPopup}
          style={popup.floatingStyles}
          state={popup.state}
        />
      )}
    </>
  );
}
