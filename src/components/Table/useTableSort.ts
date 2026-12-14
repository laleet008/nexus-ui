import { useMemo, useState } from 'react';

export type SortDirection = 'ascending' | 'descending';

export interface SortState<K extends string> {
  key: K;
  direction: SortDirection;
}

export type SortAccessor<T> = (row: T) => string | number | Date | boolean | null | undefined;

const collator = new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' });

function isEmpty(value: unknown): boolean {
  return value === null || value === undefined || value === '';
}

/** Compares two cell values: empty last, numbers and dates by value, text in natural order. */
export function compareValues(a: unknown, b: unknown): number {
  if (isEmpty(a) || isEmpty(b)) return Number(isEmpty(a)) - Number(isEmpty(b));
  if (a instanceof Date && b instanceof Date) return a.getTime() - b.getTime();
  if (typeof a === 'number' && typeof b === 'number') return a - b;
  if (typeof a === 'boolean' && typeof b === 'boolean') return Number(a) - Number(b);
  return collator.compare(String(a), String(b));
}

/**
 * Sorts rows by one column. Empty values stay last in both directions, and
 * rows that compare equal keep their original order.
 */
export function sortRows<T, K extends string>(
  rows: readonly T[],
  sort: SortState<K> | null,
  accessors: Record<K, SortAccessor<T>>,
): T[] {
  if (!sort) return [...rows];
  const accessor = accessors[sort.key];
  const factor = sort.direction === 'ascending' ? 1 : -1;
  return rows
    .map((row, index) => ({ row, index, value: accessor(row) }))
    .sort((a, b) => {
      // Empty values stay last whichever way the column is sorted.
      if (isEmpty(a.value) || isEmpty(b.value)) return compareValues(a.value, b.value);
      return compareValues(a.value, b.value) * factor || a.index - b.index;
    })
    .map(({ row }) => row);
}

export interface TableSortOptions<K extends string> {
  initial?: SortState<K> | null;
  /** Third click returns to the original order instead of flipping again. */
  allowUnsorted?: boolean;
}

/**
 * Client-side sorting for Table: returns the sorted rows and the props for
 * each sortable header (`aria-sort` state and click handler).
 */
export function useTableSort<T, K extends string>(
  rows: readonly T[],
  accessors: Record<K, SortAccessor<T>>,
  // Keys come from the accessors; `initial` must not narrow them.
  { initial = null, allowUnsorted = false }: TableSortOptions<NoInfer<K>> = {},
) {
  const [sort, setSort] = useState<SortState<K> | null>(initial);
  const sorted = useMemo(() => sortRows(rows, sort, accessors), [rows, sort, accessors]);

  const toggle = (key: K) => {
    setSort((current) => {
      if (current?.key !== key) return { key, direction: 'ascending' };
      if (current.direction === 'ascending') return { key, direction: 'descending' };
      return allowUnsorted ? null : { key, direction: 'ascending' };
    });
  };

  const getSortProps = (key: K) => ({
    sortDirection: sort?.key === key ? sort.direction : ('none' as const),
    onSort: () => {
      toggle(key);
    },
  });

  return { rows: sorted, sort, setSort, toggle, getSortProps };
}
