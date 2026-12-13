import {
  useRef,
  type ChangeEvent,
  type ClipboardEvent,
  type ComponentPropsWithRef,
  type FocusEvent,
  type KeyboardEvent,
} from 'react';
import { useControllableState } from '../../hooks/useControllableState';
import { cx } from '../../utils/cx';
import { isRtl } from '../../utils/dom';
import { useFieldControl } from '../FormField';
import styles from './PinInput.module.css';

export type PinInputType = 'numeric' | 'alphanumeric';

export interface PinInputProps extends Omit<
  ComponentPropsWithRef<'div'>,
  'onChange' | 'defaultValue' | 'children'
> {
  /** Number of boxes. */
  length?: number;
  /** Characters allowed: digits only, or letters and digits. */
  type?: PinInputType;
  /** The entered code (controlled). */
  value?: string;
  /** Initial code (uncontrolled). */
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Called once every box is filled. */
  onComplete?: (value: string) => void;
  /** Hide characters as they are typed. */
  mask?: boolean;
  /** Mark as a one-time code so browsers and password managers can autofill it from SMS or email. */
  otp?: boolean;
  /** Placeholder shown in empty boxes. */
  placeholder?: string;
  /** Accessible name for each box. */
  getInputLabel?: (index: number, length: number) => string;
  /** Submits the code with a form under this name. */
  name?: string;
  /** Focus the first box on mount. */
  autoFocus?: boolean;
  size?: 'sm' | 'md' | 'lg';
  invalid?: boolean;
  disabled?: boolean;
  required?: boolean;
  /** Id for the first box, so a label's `htmlFor` points to it. */
  id?: string;
}

const PATTERNS: Record<PinInputType, RegExp> = {
  numeric: /[0-9]/,
  alphanumeric: /[a-zA-Z0-9]/,
};

function sanitize(text: string, type: PinInputType): string {
  return Array.from(text)
    .filter((char) => PATTERNS[type].test(char))
    .join('');
}

/**
 * A row of single-character boxes for verification codes and PINs. Typing
 * advances, Backspace goes back, and pasting or autofilling a whole code fills
 * every box at once.
 */
export function PinInput({
  length = 6,
  type = 'numeric',
  value,
  defaultValue = '',
  onValueChange,
  onComplete,
  mask = false,
  otp = false,
  placeholder = '',
  getInputLabel,
  name,
  autoFocus,
  size = 'md',
  invalid,
  disabled,
  required,
  id,
  className,
  'aria-describedby': ariaDescribedBy,
  ...props
}: PinInputProps) {
  const field = useFieldControl({ id, invalid, disabled, required, describedBy: ariaDescribedBy });
  const [code, setCode] = useControllableState({
    value: value === undefined ? undefined : sanitize(value, type).slice(0, length),
    defaultValue: sanitize(defaultValue, type).slice(0, length),
    onChange: onValueChange,
  });
  const inputs = useRef<(HTMLInputElement | null)[]>([]);
  const activeIndex = Math.min(code.length, length - 1);

  function focusBox(index: number) {
    const target = inputs.current[Math.max(0, Math.min(index, length - 1))];
    target?.focus();
    target?.select();
  }

  function commit(next: string, focusIndex: number) {
    const trimmed = next.slice(0, length);
    setCode(trimmed);
    // Focus after React re-renders the boxes with their new values.
    queueMicrotask(() => {
      focusBox(Math.min(focusIndex, trimmed.length));
    });
    if (trimmed.length === length && trimmed !== code) onComplete?.(trimmed);
  }

  function insertAt(index: number, text: string) {
    const chars = sanitize(text, type);
    if (!chars) return;
    const start = Math.min(index, code.length);
    const next = code.slice(0, start) + chars + code.slice(start + chars.length);
    commit(next, start + chars.length);
  }

  function handleChange(index: number, event: ChangeEvent<HTMLInputElement>) {
    const raw = event.target.value;
    const previous = code[index] ?? '';
    if (raw === '') {
      commit(code.slice(0, index) + code.slice(index + 1), index);
      return;
    }
    // When a box already holds a character the browser appends or prepends
    // the new one; keep only what was typed.
    const typed =
      raw.length === 2 && previous && raw.includes(previous) ? raw.replace(previous, '') : raw;
    insertAt(index, typed);
  }

  function handleKeyDown(index: number, event: KeyboardEvent<HTMLInputElement>) {
    const forward = isRtl(event.currentTarget) ? 'ArrowLeft' : 'ArrowRight';
    const backward = forward === 'ArrowRight' ? 'ArrowLeft' : 'ArrowRight';
    switch (event.key) {
      case 'Backspace':
        event.preventDefault();
        if (code[index]) {
          commit(code.slice(0, index) + code.slice(index + 1), index);
        } else if (index > 0) {
          commit(code.slice(0, index - 1) + code.slice(index), index - 1);
        }
        break;
      case 'Delete':
        event.preventDefault();
        commit(code.slice(0, index) + code.slice(index + 1), index);
        break;
      case backward:
        event.preventDefault();
        focusBox(index - 1);
        break;
      case forward:
        event.preventDefault();
        if (index < code.length) focusBox(index + 1);
        break;
      case 'Home':
        event.preventDefault();
        focusBox(0);
        break;
      case 'End':
        event.preventDefault();
        focusBox(activeIndex);
        break;
      default:
        if (event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
          if (!PATTERNS[type].test(event.key)) event.preventDefault();
        }
    }
  }

  function handlePaste(index: number, event: ClipboardEvent<HTMLInputElement>) {
    event.preventDefault();
    insertAt(index, event.clipboardData.getData('text'));
  }

  function handleFocus(index: number, event: FocusEvent<HTMLInputElement>) {
    // Boxes fill in order, so focus can't land past the first empty one.
    if (index > activeIndex) {
      focusBox(activeIndex);
      return;
    }
    event.target.select();
  }

  const defaultLabel = (index: number) =>
    `${type === 'numeric' ? 'Digit' : 'Character'} ${String(index + 1)} of ${String(length)}`;

  return (
    <div
      role="group"
      aria-labelledby={field.labelledBy}
      aria-describedby={field.describedBy}
      {...props}
      className={cx(styles.root, className)}
      data-size={size}
      data-invalid={field.invalid || undefined}
      data-disabled={field.disabled || undefined}
      data-complete={code.length === length || undefined}
    >
      {Array.from({ length }, (_, index) => (
        <input
          key={index}
          ref={(element) => {
            inputs.current[index] = element;
          }}
          id={index === 0 ? field.id : undefined}
          className={styles.box}
          type={mask ? 'password' : 'text'}
          inputMode={type === 'numeric' ? 'numeric' : 'text'}
          pattern={type === 'numeric' ? '[0-9]*' : undefined}
          autoComplete={otp && index === 0 ? 'one-time-code' : 'off'}
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          // Only the first empty box is in the tab order.
          tabIndex={index === activeIndex ? 0 : -1}
          // The first box accepts a whole code from autofill.
          maxLength={index === 0 ? length : 2}
          // eslint-disable-next-line jsx-a11y/no-autofocus
          autoFocus={autoFocus && index === 0}
          value={code[index] ?? ''}
          placeholder={placeholder}
          disabled={field.disabled}
          required={field.required}
          aria-label={(getInputLabel ?? defaultLabel)(index, length)}
          aria-invalid={field.invalid || undefined}
          data-filled={code[index] ? '' : undefined}
          onChange={(event) => {
            handleChange(index, event);
          }}
          onKeyDown={(event) => {
            handleKeyDown(index, event);
          }}
          onPaste={(event) => {
            handlePaste(index, event);
          }}
          onFocus={(event) => {
            handleFocus(index, event);
          }}
        />
      ))}
      {name && <input type="hidden" name={name} value={code} />}
    </div>
  );
}
