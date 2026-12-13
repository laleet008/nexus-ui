import {
  createContext,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  type ChangeEvent,
  type ComponentPropsWithRef,
  type ReactNode,
} from 'react';
import { useControllableState } from '../../hooks/useControllableState';
import { CheckIcon, MinusIcon } from '../../icons';
import shared from '../../styles/shared.module.css';
import { cx } from '../../utils/cx';
import { useMergedRefs } from '../../utils/refs';
import { FormField, useFieldControl } from '../FormField';
import styles from './Checkbox.module.css';

interface CheckboxGroupContextValue {
  name: string | undefined;
  isChecked: (value: string) => boolean;
  toggle: (value: string, checked: boolean) => void;
  disabled: boolean;
  invalid: boolean;
  size: CheckboxSize;
}

const CheckboxGroupContext = createContext<CheckboxGroupContextValue | null>(null);

export type CheckboxSize = 'sm' | 'md' | 'lg';

export interface CheckboxProps extends Omit<
  ComponentPropsWithRef<'input'>,
  'type' | 'size' | 'children' | 'value'
> {
  /** Visible label. */
  children?: ReactNode;
  /** Help text under the label. */
  description?: ReactNode;
  /** Shows a dash for a partially selected group (aria-checked="mixed"). */
  indeterminate?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  size?: CheckboxSize;
  invalid?: boolean;
  /** Value submitted with the form, and the item's key inside CheckboxGroup. */
  value?: string;
}

/** A checkbox with label, description and indeterminate state, built on a native input. */
export function Checkbox({
  children,
  description,
  indeterminate = false,
  checked,
  defaultChecked = false,
  onCheckedChange,
  onChange,
  size,
  invalid,
  disabled,
  required,
  id,
  value,
  name,
  className,
  ref,
  'aria-describedby': ariaDescribedBy,
  ...props
}: CheckboxProps) {
  const group = useContext(CheckboxGroupContext);
  const descriptionId = useId();
  const labelId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const mergedRef = useMergedRefs(inputRef, ref);
  const field = useFieldControl({
    id,
    invalid: invalid ?? group?.invalid,
    required,
    disabled: disabled ?? group?.disabled,
    describedBy:
      [ariaDescribedBy, description ? descriptionId : undefined].filter(Boolean).join(' ') ||
      undefined,
  });
  const inGroup = group !== null && value !== undefined;
  const [ownChecked, setOwnChecked] = useControllableState({
    value: checked,
    defaultValue: defaultChecked,
    onChange: onCheckedChange,
  });
  const isChecked = inGroup ? group.isChecked(value) : ownChecked;
  const resolvedSize = size ?? group?.size ?? 'md';

  useEffect(() => {
    if (inputRef.current) inputRef.current.indeterminate = indeterminate;
  }, [indeterminate]);

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    onChange?.(event);
    if (inGroup) group.toggle(value, event.target.checked);
    else setOwnChecked(event.target.checked);
  }

  return (
    <label
      className={cx(shared.choice, styles.root, className)}
      data-size={resolvedSize}
      data-disabled={field.disabled || undefined}
      data-invalid={field.invalid || undefined}
    >
      <span className={styles.control}>
        <input
          ref={mergedRef}
          type="checkbox"
          id={field.id}
          className={cx(shared.choiceInput, styles.input)}
          checked={isChecked}
          onChange={handleChange}
          disabled={field.disabled}
          required={field.required}
          aria-invalid={field.invalid || undefined}
          aria-describedby={field.describedBy}
          aria-labelledby={children ? labelId : undefined}
          name={name ?? group?.name}
          value={value}
          {...props}
        />
        <span className={styles.box} aria-hidden="true">
          {indeterminate ? (
            <MinusIcon className={styles.mark} />
          ) : (
            <CheckIcon className={styles.mark} />
          )}
        </span>
      </span>
      {(children || description) && (
        <span className={shared.choiceText}>
          {children && (
            <span id={labelId} className={shared.choiceLabel}>
              {children}
            </span>
          )}
          {description && (
            <span id={descriptionId} className={shared.choiceDescription}>
              {description}
            </span>
          )}
        </span>
      )}
    </label>
  );
}

export interface CheckboxGroupProps extends Omit<
  ComponentPropsWithRef<'div'>,
  'defaultValue' | 'onChange'
> {
  /** Group label, rendered as a legend. */
  label: ReactNode;
  description?: ReactNode;
  error?: ReactNode;
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
  /** Shared name for every checkbox. */
  name?: string;
  orientation?: 'vertical' | 'horizontal';
  disabled?: boolean;
  required?: boolean;
  size?: CheckboxSize;
  hideLabel?: boolean;
  children: ReactNode;
}

/** A labelled group of checkboxes with a shared array value. */
export function CheckboxGroup({
  label,
  description,
  error,
  value,
  defaultValue = [],
  onValueChange,
  name,
  orientation = 'vertical',
  disabled = false,
  required = false,
  size = 'md',
  hideLabel = false,
  children,
  className,
  ...props
}: CheckboxGroupProps) {
  const [selected, setSelected] = useControllableState({
    value,
    defaultValue,
    onChange: onValueChange,
  });
  const invalid = error !== undefined && error !== null && error !== false && error !== '';
  const context = useMemo<CheckboxGroupContextValue>(
    () => ({
      name,
      disabled,
      invalid,
      size,
      isChecked: (itemValue) => selected.includes(itemValue),
      toggle: (itemValue, checked) =>
        setSelected((previous) =>
          checked
            ? previous.includes(itemValue)
              ? previous
              : [...previous, itemValue]
            : previous.filter((v) => v !== itemValue),
        ),
    }),
    [disabled, invalid, name, selected, setSelected, size],
  );

  return (
    <FormField
      group
      label={label}
      description={description}
      error={error}
      disabled={disabled}
      required={required}
      hideLabel={hideLabel}
      className={className}
    >
      <CheckboxGroupContext.Provider value={context}>
        <div className={shared.choiceGroup} data-orientation={orientation} {...props}>
          {children}
        </div>
      </CheckboxGroupContext.Provider>
    </FormField>
  );
}
