import { useCallback, useMemo, useRef, type ComponentPropsWithRef } from 'react';
import { useControllableState } from '../../hooks/useControllableState';
import { useRovingFocus } from '../../hooks/useRovingFocus';
import { useRovingTabIndex } from '../../hooks/useRovingTabIndex';
import { cx } from '../../utils/cx';
import { useMergedRefs } from '../../utils/refs';
import {
  ButtonGroupContext,
  type ButtonGroupContextValue,
  type ButtonSize,
  type ButtonVariant,
} from '../Button/buttonContext';
import styles from './ButtonGroup.module.css';

export type SelectionMode = 'none' | 'single' | 'multiple';

export interface ButtonGroupProps extends Omit<
  ComponentPropsWithRef<'div'>,
  'defaultValue' | 'onChange'
> {
  /** Accessible name for the group (required for toolbars and toggle groups). */
  label?: string;
  orientation?: 'horizontal' | 'vertical';
  /** Join buttons into a single segmented control. */
  attached?: boolean;
  /** Size applied to every button unless a button overrides it. */
  size?: ButtonSize;
  variant?: ButtonVariant;
  disabled?: boolean;
  /**
   * Turn the group into a toolbar: one tab stop, arrow keys move between
   * buttons (WAI-ARIA toolbar pattern).
   */
  toolbar?: boolean;
  /** Make ToggleButton children select one or many values. */
  selectionMode?: SelectionMode;
  /** Selected values (controlled). */
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
  /** In single selection, allow deselecting the active item. */
  allowEmpty?: boolean;
}

const ITEM_SELECTOR = 'button, a[href], [role="button"]';

/**
 * Groups related buttons. Optionally joins them visually, behaves as a
 * keyboard toolbar, or manages single/multiple toggle selection.
 */
export function ButtonGroup({
  label,
  orientation = 'horizontal',
  attached = false,
  size,
  variant,
  disabled,
  toolbar = false,
  selectionMode = 'none',
  value,
  defaultValue = [],
  onValueChange,
  allowEmpty = false,
  className,
  children,
  onKeyDown,
  ref,
  ...props
}: ButtonGroupProps) {
  const localRef = useRef<HTMLDivElement>(null);
  const mergedRef = useMergedRefs(localRef, ref);
  const [selected, setSelected] = useControllableState({
    value,
    defaultValue,
    onChange: onValueChange,
  });

  const toggle = useCallback(
    (itemValue: string) => {
      setSelected((previous) => {
        const isOn = previous.includes(itemValue);
        if (selectionMode === 'multiple') {
          return isOn ? previous.filter((v) => v !== itemValue) : [...previous, itemValue];
        }
        if (isOn) return allowEmpty ? [] : previous;
        return [itemValue];
      });
    },
    [allowEmpty, selectionMode, setSelected],
  );

  const context = useMemo<ButtonGroupContextValue>(
    () => ({
      size,
      variant,
      disabled,
      selection:
        selectionMode === 'none'
          ? undefined
          : { isPressed: (itemValue) => selected.includes(itemValue), toggle },
    }),
    [disabled, selected, selectionMode, size, toggle, variant],
  );

  const handleRoving = useRovingFocus({ orientation, itemSelector: ITEM_SELECTOR });
  useRovingTabIndex(localRef, ITEM_SELECTOR, toolbar);

  return (
    <ButtonGroupContext.Provider value={context}>
      {/* The keydown handler implements roving focus when the role is toolbar. */}
      {/* eslint-disable-next-line jsx-a11y/no-static-element-interactions */}
      <div
        ref={mergedRef}
        role={toolbar ? 'toolbar' : 'group'}
        aria-label={label}
        aria-orientation={toolbar && orientation === 'vertical' ? 'vertical' : undefined}
        className={cx(styles.group, className)}
        data-orientation={orientation}
        data-attached={attached || undefined}
        onKeyDown={(event) => {
          onKeyDown?.(event);
          if (toolbar && !event.defaultPrevented) handleRoving(event);
        }}
        {...props}
      >
        {children}
      </div>
    </ButtonGroupContext.Provider>
  );
}
