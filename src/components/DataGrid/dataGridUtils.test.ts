import { describe, expect, it } from 'vitest';
import {
  clampWidth,
  filterRows,
  formatGridValue,
  getRowRange,
  type DataGridColumn,
} from './dataGridUtils';

interface Person {
  name: string;
  team: string;
  age: number | null;
}

const people: Person[] = [
  { name: 'Ada', team: 'Research', age: 36 },
  { name: 'Grace', team: 'Platform', age: null },
  { name: 'Alan', team: 'Research', age: 41 },
];

const columns: DataGridColumn<Person>[] = [
  { key: 'name', header: 'Name', value: (row) => row.name },
  { key: 'team', header: 'Team', value: (row) => row.team, searchable: false },
  { key: 'age', header: 'Age', value: (row) => row.age, minWidth: 40, maxWidth: 120 },
];

describe('formatGridValue', () => {
  it('turns raw values into text', () => {
    expect(formatGridValue(null)).toBe('');
    expect(formatGridValue(undefined)).toBe('');
    expect(formatGridValue(3)).toBe('3');
    expect(formatGridValue(true)).toBe('true');
    expect(formatGridValue(new Date(2026, 0, 2))).toBe(new Date(2026, 0, 2).toLocaleDateString());
  });
});

describe('filterRows', () => {
  it('returns a copy when nothing filters', () => {
    const result = filterRows(people, columns, '  ', { team: null });
    expect(result).toEqual(people);
    expect(result).not.toBe(people);
  });

  it('searches searchable columns, ignoring case', () => {
    expect(filterRows(people, columns, 'AL', {}).map((row) => row.name)).toEqual(['Alan']);
    expect(filterRows(people, columns, 'research', {})).toEqual([]);
    expect(filterRows(people, columns, '41', {}).map((row) => row.name)).toEqual(['Alan']);
  });

  it('combines exact column filters with the search', () => {
    expect(filterRows(people, columns, '', { team: 'Research' }).map((row) => row.name)).toEqual([
      'Ada',
      'Alan',
    ]);
    expect(filterRows(people, columns, 'ada', { team: 'Research' }).map((row) => row.name)).toEqual(
      ['Ada'],
    );
  });
});

describe('getRowRange', () => {
  it('adds overscan and stays within the rows', () => {
    expect(getRowRange(0, 200, 40, 100, 2)).toEqual({ start: 0, end: 6 });
    expect(getRowRange(400, 200, 40, 100, 2)).toEqual({ start: 8, end: 16 });
    // Part-scrolled: rows 0–5 are each partly visible.
    expect(getRowRange(20, 200, 40, 100, 0)).toEqual({ start: 0, end: 5 });
    expect(getRowRange(3960, 200, 40, 100, 2)).toEqual({ start: 97, end: 99 });
    expect(getRowRange(-50, 200, 40, 3, 0)).toEqual({ start: 0, end: 2 });
    expect(getRowRange(0, 200, 40, 0, 2)).toEqual({ start: 0, end: -1 });
  });
});

describe('clampWidth', () => {
  it('keeps widths within the column limits', () => {
    const [name, , age] = columns;
    if (!name || !age) throw new Error('columns missing');
    expect(clampWidth(name, 10)).toBe(64);
    expect(clampWidth(name, 999.6)).toBe(1000);
    expect(clampWidth(age, 20)).toBe(40);
    expect(clampWidth(age, 300)).toBe(120);
  });
});
