import {
  createContext,
  useContext,
  useId,
  useMemo,
  type ChangeEvent,
  type ComponentPropsWithRef,
  type ReactNode,
} from 'react';
import { useControllableState } from '../../hooks/useControllableState';
import shared from '../../styles/shared.module.css';
import { cx } from '../../utils/cx';
import { FormField } from '../FormField';
import styles from './RadioGroup.module.css';

export type RadioVariant = 'default' | 'cards';
export type RadioSize = 'sm' | 'md' | 'lg';

interface RadioGroupContextValue {
  name: string;
  selected: string | null;
  select: (value: string) => void;
  disabled: boolean;
  required: boolean;
  invalid: boolean;
  variant: RadioVariant;
  size: RadioSize;
}

const RadioGroupContext = createContext<RadioGroupContextValue | null>(null);

function useRadioGroup(): RadioGroupContextValue {
  const context = useContext(RadioGroupContext);
  if (!context) throw new Error('Radio must be rendered inside <RadioGroup>.');
  return context;
}

export interface RadioGroupProps extends Omit<
  ComponentPropsWithRef<'div'>,
  'defaultValue' | 'onChange'
> {
  /** Group label, rendered as a legend. */
  label: ReactNode;
  description?: ReactNode;
  error?: ReactNode;
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (value: string) => void;
  /** Form field name. Generated when omitted. */
  name?: string;
  orientation?: 'vertical' | 'horizontal';
  /** `cards` shows each option as a selectable card. */
  variant?: RadioVariant;
  size?: RadioSize;
  disabled?: boolean;
  required?: boolean;
  hideLabel?: boolean;
  children: ReactNode;
}

/**
 * A set of mutually exclusive options. Built on native radio inputs, so
 * arrow keys move and select within the group and forms submit the value.
 */
export function RadioGroup({
  label,
  description,
  error,
  value,
  defaultValue = null,
  onValueChange,
  name,
  orientation = 'vertical',
  variant = 'default',
  size = 'md',
  disabled = false,
  required = false,
  hideLabel = false,
  className,
  children,
  ...props
}: RadioGroupProps) {
  const generatedName = useId();
  const [selected, setSelected] = useControllableState<string | null>({
    value,
    defaultValue,
    onChange: onValueChange as ((value: string | null) => void) | undefined,
  });
  const invalid = error !== undefined && error !== null && error !== false && error !== '';
  const context = useMemo<RadioGroupContextValue>(
    () => ({
      name: name ?? generatedName,
      selected,
      select: setSelected,
      disabled,
      required,
      invalid,
      variant,
      size,
    }),
    [disabled, generatedName, invalid, name, required, selected, setSelected, size, variant],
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
      <RadioGroupContext.Provider value={context}>
        <div
          className={cx(shared.choiceGroup, variant === 'cards' && styles.cards)}
          data-orientation={orientation}
          {...props}
        >
          {children}
        </div>
      </RadioGroupContext.Provider>
    </FormField>
  );
}

export interface RadioProps extends Omit<
  ComponentPropsWithRef<'input'>,
  'type' | 'value' | 'children' | 'size'
> {
  value: string;
  /** Visible label. */
  children: ReactNode;
  description?: ReactNode;
  /** Extra content on the end side of a card, e.g. a price. */
  aside?: ReactNode;
}

/** One option inside a RadioGroup. */
export function Radio({
  value,
  children,
  description,
  aside,
  disabled,
  className,
  onChange,
  ...props
}: RadioProps) {
  const group = useRadioGroup();
  const labelId = useId();
  const descriptionId = useId();
  const isDisabled = disabled ?? group.disabled;

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    onChange?.(event);
    if (event.target.checked) group.select(value);
  }

  return (
    <label
      className={cx(shared.choice, styles.radio, className)}
      data-variant={group.variant}
      data-size={group.size}
      data-disabled={isDisabled || undefined}
      data-invalid={group.invalid || undefined}
      data-checked={group.selected === value || undefined}
    >
      <span className={styles.control}>
        <input
          type="radio"
          className={cx(shared.choiceInput, styles.input)}
          name={group.name}
          value={value}
          checked={group.selected === value}
          onChange={handleChange}
          disabled={isDisabled}
          required={group.required}
          aria-labelledby={labelId}
          aria-describedby={description ? descriptionId : undefined}
          {...props}
        />
        <span className={styles.circle} aria-hidden="true" />
      </span>
      <span className={shared.choiceText}>
        <span id={labelId} className={shared.choiceLabel}>
          {children}
        </span>
        {description && (
          <span id={descriptionId} className={shared.choiceDescription}>
            {description}
          </span>
        )}
      </span>
      {aside && <span className={styles.aside}>{aside}</span>}
    </label>
  );
}
