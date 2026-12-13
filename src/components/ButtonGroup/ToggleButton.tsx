import type { MouseEvent } from 'react';
import { useControllableState } from '../../hooks/useControllableState';
import { Button, type ButtonProps } from '../Button';
import { useButtonGroup } from '../Button/buttonContext';

export type ToggleButtonProps = Omit<ButtonProps, 'as' | 'value'> & {
  /** Identifies the button inside a selectable ButtonGroup. */
  value?: string;
  /** Pressed state (controlled, standalone use). */
  pressed?: boolean;
  defaultPressed?: boolean;
  onPressedChange?: (pressed: boolean) => void;
};

/**
 * A button that stays pressed (`aria-pressed`). Works standalone, or inside a
 * ButtonGroup with `selectionMode` to build segmented controls.
 */
export function ToggleButton({
  value,
  pressed,
  defaultPressed = false,
  onPressedChange,
  onClick,
  ...props
}: ToggleButtonProps) {
  const group = useButtonGroup();
  const selection = group?.selection;
  const [ownPressed, setOwnPressed] = useControllableState({
    value: pressed,
    defaultValue: defaultPressed,
    onChange: onPressedChange,
  });
  const isPressed = selection && value !== undefined ? selection.isPressed(value) : ownPressed;

  function handleClick(event: MouseEvent<HTMLElement>) {
    onClick?.(event);
    if (event.defaultPrevented) return;
    if (selection && value !== undefined) selection.toggle(value);
    else setOwnPressed(!ownPressed);
  }

  return (
    <Button
      {...props}
      value={value}
      aria-pressed={isPressed}
      data-roving-preferred={isPressed ? '' : undefined}
      onClick={handleClick}
    />
  );
}
