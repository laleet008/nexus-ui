import { useMemo, type Ref, type RefCallback } from 'react';

/** Assigns a value to a callback ref or object ref. */
export function setRef<T>(ref: Ref<T> | undefined, value: T | null): void {
  if (typeof ref === 'function') {
    ref(value);
  } else if (ref) {
    ref.current = value;
  }
}

/** Combines several refs into one callback ref. */
export function mergeRefs<T>(...refs: (Ref<T> | undefined)[]): RefCallback<T> {
  return (value: T | null) => {
    for (const ref of refs) setRef(ref, value);
  };
}

/** Memoised version of mergeRefs for up to three refs. */
export function useMergedRefs<T>(a: Ref<T> | undefined, b: Ref<T> | undefined, c?: Ref<T>) {
  return useMemo(() => mergeRefs(a, b, c), [a, b, c]);
}
