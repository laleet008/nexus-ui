import { describe, expect, it } from 'vitest';
import { fuzzyMatch, splitByIndices } from './fuzzy';

describe('fuzzyMatch', () => {
  it('matches in-order subsequences and rejects the rest', () => {
    expect(fuzzyMatch('stg', 'Settings')?.indices).toEqual([0, 2, 6]);
    expect(fuzzyMatch('gst', 'Settings')).toBeNull();
    expect(fuzzyMatch('xyz', 'Settings')).toBeNull();
  });

  it('returns an empty match for a blank query', () => {
    expect(fuzzyMatch('  ', 'Anything')).toEqual({ score: 0, indices: [] });
  });

  it('ignores case, accents and spaces in the query', () => {
    expect(fuzzyMatch('CAFE', 'Café menu')?.indices).toEqual([0, 1, 2, 3]);
    expect(fuzzyMatch('new sec', 'Insert new section')).not.toBeNull();
  });

  it('prefers word starts over earlier letters', () => {
    expect(fuzzyMatch('ns', 'Insert new section')?.indices).toEqual([7, 11]);
    expect(fuzzyMatch('tm', 'Toggle theme mode')?.indices).toEqual([0, 13]);
    expect(fuzzyMatch('tm', 'toggleMenu')?.indices).toEqual([0, 6]);
  });

  it('keeps the first occurrence when a later word start cannot finish the match', () => {
    // The "s" of "Insert" is used because the word-start "s" of "sync" leaves no "r" after it.
    expect(fuzzyMatch('sr', 'Insert sync')?.indices).toEqual([2, 4]);
  });

  it('scores word-start, contiguous and shorter matches higher', () => {
    const score = (query: string, text: string) => fuzzyMatch(query, text)?.score ?? -Infinity;
    expect(score('set', 'Settings')).toBeGreaterThan(score('set', 'Reset password'));
    expect(score('op', 'Open project')).toBeGreaterThan(score('op', 'Go to profile'));
    expect(score('help', 'Help')).toBeGreaterThan(score('help', 'Help and documentation'));
  });

  it('matches text with combining marks without highlighting', () => {
    const decomposed = 'Café';
    expect(fuzzyMatch('cafe', decomposed)).toEqual({ score: 1, indices: [] });
    expect(fuzzyMatch('tea', decomposed)).toBeNull();
  });
});

describe('splitByIndices', () => {
  it('groups adjacent matched and unmatched characters', () => {
    expect(splitByIndices('Settings', [0, 1, 6])).toEqual([
      { text: 'Se', match: true },
      { text: 'ttin', match: false },
      { text: 'g', match: true },
      { text: 's', match: false },
    ]);
    expect(splitByIndices('', [])).toEqual([]);
  });
});
