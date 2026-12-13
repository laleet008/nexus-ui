import { useId, type ChangeEvent, type ComponentPropsWithRef, type ReactNode } from 'react';
import { useControllableState } from '../../hooks/useControllableState';
import { CheckIcon } from '../../icons';
import shared from '../../styles/shared.module.css';
import { cx } from '../../utils/cx';
import { useFieldControl } from '../FormField';
import styles from './Switch.module.css';

export interface SwitchProps extends Omit<
  ComponentPropsWithRef<'input'>,
  'type' | 'size' | 'children'
> {
  /** Visible label. */
  children?: ReactNode;
  description?: ReactNode;
  onCheckedChange?: (checked: boolean) => void;
  size?: 'sm' | 'md';
  /** Place the label before (start) or after (end) the switch. */
  labelPosition?: 'start' | 'end';
}

/**
 * Turns a setting on or off immediately. A native checkbox with
 * `role="switch"`, so it is announced as "on/off" and works in forms.
 */
export function Switch({
  children,
  description,
  checked,
  defaultChecked = false,
  onCheckedChange,
  onChange,
  size = 'md',
  labelPosition = 'end',
  disabled,
  required,
  id,
  className,
  'aria-describedby': ariaDescribedBy,
  ...props
}: SwitchProps) {
  const labelId = useId();
  const descriptionId = useId();
  const field = useFieldControl({
    id,
    disabled,
    required,
    describedBy:
      [ariaDescribedBy, description ? descriptionId : undefined].filter(Boolean).join(' ') ||
      undefined,
  });
  const [isOn, setOn] = useControllableState({
    value: checked,
    defaultValue: defaultChecked,
    onChange: onCheckedChange,
  });

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    onChange?.(event);
    setOn(event.target.checked);
  }

  return (
    <label
      className={cx(shared.choice, styles.root, className)}
      data-size={size}
      data-label-position={labelPosition}
      data-disabled={field.disabled || undefined}
    >
      <span className={styles.track}>
        <input
          type="checkbox"
          role="switch"
          id={field.id}
          className={cx(shared.choiceInput, styles.input)}
          checked={isOn}
          onChange={handleChange}
          disabled={field.disabled}
          required={field.required}
          aria-labelledby={children ? labelId : undefined}
          aria-describedby={field.describedBy}
          {...props}
        />
        <span className={styles.thumb} aria-hidden="true">
          <CheckIcon className={styles.check} />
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
