import { useCallback, useState, type SetStateAction } from 'react';

export interface ControllableStateOptions<T> {
  /** Controlled value. When defined, internal state is ignored. */
  value?: T | undefined;
  /** Initial value for uncontrolled use. */
  defaultValue: T;
  /** Called with the next value whenever it changes. */
  onChange?: ((value: T) => void) | undefined;
}

/**
 * State that can be controlled by a parent (value + onChange) or managed
 * internally (defaultValue). Every stateful component uses this so both
 * modes behave the same way.
 */
export function useControllableState<T>({
  value,
  defaultValue,
  onChange,
}: ControllableStateOptions<T>): [T, (next: SetStateAction<T>) => void] {
  const [internal, setInternal] = useState<T>(defaultValue);
  const isControlled = value !== undefined;
  const current = isControlled ? value : internal;

  const setValue = useCallback(
    (next: SetStateAction<T>) => {
      const resolved = typeof next === 'function' ? (next as (previous: T) => T)(current) : next;
      if (Object.is(resolved, current)) return;
      if (!isControlled) setInternal(resolved);
      onChange?.(resolved);
    },
    [current, isControlled, onChange],
  );

  return [current, setValue];
}
