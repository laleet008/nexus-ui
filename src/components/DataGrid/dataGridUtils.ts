import type { ReactNode } from 'react';
import type { ListboxOption } from '../../primitives/listbox';
import type { SortAccessor } from '../Table/useTableSort';

export type GridValue = ReturnType<SortAccessor<unknown>>;

export interface DataGridColumn<T> {
  /** Stable identifier, used for sort, filter and width state. */
  key: string;
  /** Header text; also names the column for assistive technology. */
  header: string;
  /** The cell's raw value, used to sort, search, filter and (by default) display. */
  value: (row: T) => GridValue;
  /** Custom cell content. Keep it non-interactive: the cell itself takes focus. */
  render?: (row: T) => ReactNode;
  /** Width in pixels. */
  width?: number;
  minWidth?: number;
  maxWidth?: number;
  sortable?: boolean;
  resizable?: boolean;
  /** Include this column in the search box. */
  searchable?: boolean;
  /** Adds a filter menu for this column to the toolbar, matching values exactly. */
  filterOptions?: readonly ListboxOption[];
  align?: 'start' | 'center' | 'end';
  /** Right-aligned tabular figures. */
  numeric?: boolean;
  /** Cells in this column name their row (`rowheader`). */
  rowHeader?: boolean;
}

export const DEFAULT_COLUMN_WIDTH = 160;
export const DEFAULT_MIN_WIDTH = 64;

/** Display text for a raw value. */
export function formatGridValue(value: GridValue): string {
  if (value === null || value === undefined) return '';
  if (value instanceof Date) return value.toLocaleDateString();
  return String(value);
}

/** Keeps rows that match the search text (any searchable column) and every column filter. */
export function filterRows<T>(
  rows: readonly T[],
  columns: readonly DataGridColumn<T>[],
  query: string,
  columnFilters: Readonly<Record<string, string | null>>,
): T[] {
  const needle = query.trim().toLocaleLowerCase();
  const searchable = columns.filter((column) => column.searchable !== false);
  const active = columns.flatMap((column) => {
    const filter = columnFilters[column.key];
    return filter === undefined || filter === null ? [] : [{ column, filter }];
  });
  if (!needle && active.length === 0) return [...rows];
  return rows.filter(
    (row) =>
      active.every(({ column, filter }) => formatGridValue(column.value(row)) === filter) &&
      (!needle ||
        searchable.some((column) =>
          formatGridValue(column.value(row)).toLocaleLowerCase().includes(needle),
        )),
  );
}

/** The first and last row indexes to render for a scroll position, with overscan. */
export function getRowRange(
  scrollTop: number,
  viewportHeight: number,
  rowHeight: number,
  rowCount: number,
  overscan: number,
): { start: number; end: number } {
  if (rowCount === 0) return { start: 0, end: -1 };
  const top = Math.max(0, scrollTop);
  const first = Math.floor(top / rowHeight);
  const last = Math.floor((top + viewportHeight - 1) / rowHeight);
  return {
    start: Math.max(0, first - overscan),
    end: Math.min(rowCount - 1, last + overscan),
  };
}

export function clampWidth<T>(column: DataGridColumn<T>, width: number): number {
  const min = column.minWidth ?? DEFAULT_MIN_WIDTH;
  const max = column.maxWidth ?? Number.POSITIVE_INFINITY;
  return Math.round(Math.min(max, Math.max(min, width)));
}
