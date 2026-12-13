import { useId, useState, type ChangeEvent, type KeyboardEvent } from 'react';
import { useControllableState } from '../../hooks/useControllableState';
import { EyeIcon, EyeOffIcon, WarningIcon } from '../../icons';
import { Input, type InputProps } from '../Input';
import { estimatePasswordStrength, type PasswordStrength } from './strength';
import styles from './PasswordInput.module.css';

export interface PasswordInputProps extends Omit<
  InputProps,
  'type' | 'value' | 'defaultValue' | 'endAdornment'
> {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Show the value in plain text (controlled). */
  visible?: boolean;
  defaultVisible?: boolean;
  onVisibleChange?: (visible: boolean) => void;
  /** Show a strength meter below the field (for new passwords). */
  showStrength?: boolean;
  /** Custom strength estimator. */
  getStrength?: (value: string) => PasswordStrength;
  /** Warn when Caps Lock is on. */
  detectCapsLock?: boolean;
  showLabel?: string;
  capsLockMessage?: string;
}

/**
 * Password field with a show/hide toggle, a Caps Lock warning and an
 * optional strength meter for sign-up and change-password flows.
 */
export function PasswordInput({
  value,
  defaultValue = '',
  onValueChange,
  visible,
  defaultVisible = false,
  onVisibleChange,
  showStrength = false,
  getStrength = estimatePasswordStrength,
  detectCapsLock = true,
  showLabel = 'Show password',
  capsLockMessage = 'Caps Lock is on',
  autoComplete,
  onChange,
  onKeyDown,
  onKeyUp,
  onBlur,
  'aria-describedby': ariaDescribedBy,
  disabled,
  ...props
}: PasswordInputProps) {
  const baseId = useId();
  const [text, setText] = useControllableState({ value, defaultValue, onChange: onValueChange });
  const [isVisible, setVisible] = useControllableState({
    value: visible,
    defaultValue: defaultVisible,
    onChange: onVisibleChange,
  });
  const [capsLock, setCapsLock] = useState(false);
  const strength = showStrength && text.length > 0 ? getStrength(text) : null;

  const capsId = `${baseId}-caps`;
  const strengthId = `${baseId}-strength`;
  const describedBy =
    [ariaDescribedBy, capsLock ? capsId : undefined, strength ? strengthId : undefined]
      .filter(Boolean)
      .join(' ') || undefined;

  function updateCapsLock(event: KeyboardEvent<HTMLInputElement>) {
    if (detectCapsLock && typeof event.getModifierState === 'function') {
      setCapsLock(event.getModifierState('CapsLock'));
    }
  }

  return (
    <div className={styles.root}>
      <Input
        {...props}
        type={isVisible ? 'text' : 'password'}
        value={text}
        disabled={disabled}
        autoComplete={autoComplete ?? (showStrength ? 'new-password' : 'current-password')}
        spellCheck={false}
        autoCapitalize="off"
        aria-describedby={describedBy}
        onChange={(event: ChangeEvent<HTMLInputElement>) => {
          onChange?.(event);
          setText(event.target.value);
        }}
        onKeyDown={(event) => {
          onKeyDown?.(event);
          updateCapsLock(event);
        }}
        onKeyUp={(event) => {
          onKeyUp?.(event);
          updateCapsLock(event);
        }}
        onBlur={(event) => {
          onBlur?.(event);
          setCapsLock(false);
        }}
        endAdornment={
          <button
            type="button"
            className={styles.toggle}
            aria-label={showLabel}
            aria-pressed={isVisible}
            disabled={disabled}
            title={showLabel}
            onClick={() => setVisible(!isVisible)}
          >
            {isVisible ? <EyeOffIcon /> : <EyeIcon />}
          </button>
        }
      />
      {capsLock && (
        <p id={capsId} className={styles.caps} role="status">
          <WarningIcon aria-hidden="true" />
          {capsLockMessage}
        </p>
      )}
      {strength && (
        <div id={strengthId} className={styles.strength} data-score={strength.score}>
          <div className={styles.meter} aria-hidden="true">
            {[0, 1, 2, 3].map((segment) => (
              <span
                key={segment}
                className={styles.segment}
                data-filled={segment < strength.score ? true : undefined}
              />
            ))}
          </div>
          <p className={styles.strengthText} aria-live="polite">
            Strength: {strength.label}
            {strength.suggestions.length > 0 && strength.score < 3
              ? `. ${strength.suggestions[0] ?? ''}.`
              : ''}
          </p>
        </div>
      )}
    </div>
  );
}
