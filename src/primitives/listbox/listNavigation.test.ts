import { describe, expect, it } from 'vitest';
import {
  defaultOptionFilter,
  findEnabledIndex,
  getNavigationIndex,
  normalizeText,
  splitMatch,
} from './listNavigation';

const items = Array.from({ length: 25 }, (_, index) => ({ disabled: index % 5 === 0 }));

describe('getNavigationIndex', () => {
  it('moves by one and skips disabled items without wrapping', () => {
    expect(getNavigationIndex('ArrowDown', items, -1)).toBe(1);
    expect(getNavigationIndex('ArrowDown', items, 4)).toBe(6);
    expect(getNavigationIndex('ArrowUp', items, 6)).toBe(4);
    expect(getNavigationIndex('ArrowUp', items, -1)).toBe(24);
    expect(getNavigationIndex('ArrowUp', items, 1)).toBe(1);
    expect(getNavigationIndex('ArrowDown', items, 24)).toBe(24);
  });

  it('jumps to the ends and by pages', () => {
    expect(getNavigationIndex('Home', items, 12)).toBe(1);
    expect(getNavigationIndex('End', items, 2)).toBe(24);
    expect(getNavigationIndex('PageDown', items, 1)).toBe(11);
    expect(getNavigationIndex('PageDown', items, 20)).toBe(24);
    expect(getNavigationIndex('PageUp', items, 22)).toBe(12);
    expect(getNavigationIndex('PageUp', items, 3)).toBe(1);
    expect(getNavigationIndex('PageUp', items, 1)).toBe(1);
    expect(getNavigationIndex('PageDown', [{}, { disabled: true }], 0)).toBe(0);
    expect(getNavigationIndex('Enter', items, 3)).toBeNull();
  });

  it('finds enabled items in either direction', () => {
    expect(findEnabledIndex(items, 5, 1)).toBe(6);
    expect(findEnabledIndex(items, 5, -1)).toBe(4);
    expect(findEnabledIndex([{ disabled: true }], 0, 1)).toBe(-1);
  });
});

describe('filtering and highlighting', () => {
  const option = {
    value: 'zurich',
    label: 'Zürich',
    description: 'Switzerland',
    keywords: ['ZRH'],
  };

  it('matches label, description and keywords ignoring case and accents', () => {
    expect(normalizeText('Ÿes Café')).toBe('yes cafe');
    expect(defaultOptionFilter(option, 'zur')).toBe(true);
    expect(defaultOptionFilter(option, 'swiss')).toBe(false);
    expect(defaultOptionFilter(option, 'switz')).toBe(true);
    expect(defaultOptionFilter(option, 'zrh')).toBe(true);
    expect(defaultOptionFilter(option, '  ')).toBe(true);
  });

  it('splits text around the first match, mapping accents back to the original', () => {
    expect(splitMatch('Zürich', 'uri')).toEqual(['Z', 'üri', 'ch']);
    expect(splitMatch('New York', 'york')).toEqual(['New ', 'York', '']);
    expect(splitMatch('New York', 'x')).toBeNull();
    expect(splitMatch('New York', ' ')).toBeNull();
  });
});
