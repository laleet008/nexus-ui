import { act, renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { compareValues, sortRows, useTableSort } from './useTableSort';

interface Row {
  name: string;
  size: number | null;
  date?: Date;
  active: boolean;
}

const rows: Row[] = [
  { name: 'file10', size: 30, active: true, date: new Date('2026-03-02') },
  { name: 'File2', size: null, active: false, date: new Date('2026-01-05') },
  { name: 'file1', size: 30, active: false },
  { name: 'éclair', size: 5, active: true, date: new Date('2026-02-01') },
];

const accessors = {
  name: (row: Row) => row.name,
  size: (row: Row) => row.size,
  date: (row: Row) => row.date,
  active: (row: Row) => row.active,
};

describe('compareValues', () => {
  it('compares numbers, dates, booleans and text naturally', () => {
    expect(compareValues(2, 10)).toBeLessThan(0);
    expect(compareValues(new Date(2026, 1, 1), new Date(2025, 1, 1))).toBeGreaterThan(0);
    expect(compareValues(false, true)).toBeLessThan(0);
    expect(compareValues('file2', 'File10')).toBeLessThan(0);
    expect(compareValues('a', 'A')).toBe(0);
  });

  it('puts empty values last', () => {
    expect(compareValues(null, 1)).toBe(1);
    expect(compareValues('', 'a')).toBe(1);
    expect(compareValues(1, undefined)).toBe(-1);
    expect(compareValues(null, '')).toBe(0);
  });
});

describe('sortRows', () => {
  it('returns a copy in the original order without a sort', () => {
    const result = sortRows(rows, null, accessors);
    expect(result).toEqual(rows);
    expect(result).not.toBe(rows);
  });

  it('sorts both ways, keeping ties stable and empties last', () => {
    const names = (list: Row[]) => list.map((row) => row.name);
    expect(names(sortRows(rows, { key: 'name', direction: 'ascending' }, accessors))).toEqual([
      'éclair',
      'file1',
      'File2',
      'file10',
    ]);
    expect(names(sortRows(rows, { key: 'size', direction: 'ascending' }, accessors))).toEqual([
      'éclair',
      'file10',
      'file1',
      'File2',
    ]);
    expect(names(sortRows(rows, { key: 'size', direction: 'descending' }, accessors))).toEqual([
      'file10',
      'file1',
      'éclair',
      'File2',
    ]);
    expect(names(sortRows(rows, { key: 'date', direction: 'descending' }, accessors))).toEqual([
      'file10',
      'éclair',
      'File2',
      'file1',
    ]);
  });
});

describe('useTableSort', () => {
  it('cycles a column ascending, descending and back', () => {
    const { result } = renderHook(() => useTableSort(rows, accessors));
    expect(result.current.getSortProps('name').sortDirection).toBe('none');
    act(() => {
      result.current.getSortProps('name').onSort();
    });
    expect(result.current.sort).toEqual({ key: 'name', direction: 'ascending' });
    expect(result.current.rows[0]?.name).toBe('éclair');
    act(() => {
      result.current.toggle('name');
    });
    expect(result.current.getSortProps('name').sortDirection).toBe('descending');
    expect(result.current.getSortProps('size').sortDirection).toBe('none');
    act(() => {
      result.current.toggle('name');
    });
    expect(result.current.sort?.direction).toBe('ascending');
    act(() => {
      result.current.toggle('size');
    });
    expect(result.current.sort).toEqual({ key: 'size', direction: 'ascending' });
  });

  it('can return to the original order and start sorted', () => {
    const { result } = renderHook(() =>
      useTableSort(rows, accessors, {
        initial: { key: 'active', direction: 'descending' },
        allowUnsorted: true,
      }),
    );
    expect(result.current.rows.map((row) => row.active)).toEqual([true, true, false, false]);
    act(() => {
      result.current.toggle('active');
    });
    expect(result.current.sort).toBeNull();
    expect(result.current.rows).toEqual(rows);
    act(() => {
      result.current.setSort({ key: 'size', direction: 'descending' });
    });
    expect(result.current.rows[0]?.name).toBe('file10');
  });
});
