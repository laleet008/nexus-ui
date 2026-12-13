import { describe, expect, it } from 'vitest';
import { getPaginationItems } from './getPaginationItems';

const items = (page: number, totalPages: number, siblingCount?: number, boundaryCount?: number) =>
  getPaginationItems({ page, totalPages, siblingCount, boundaryCount });

describe('getPaginationItems', () => {
  it('lists every page when they fit', () => {
    expect(items(1, 1)).toEqual([1]);
    expect(items(2, 3)).toEqual([1, 2, 3]);
    expect(items(4, 7)).toEqual([1, 2, 3, 4, 5, 6, 7]);
    expect(items(1, 0)).toEqual([]);
  });

  it('adds ellipses around the current page', () => {
    expect(items(1, 10)).toEqual([1, 2, 3, 4, 5, 'end-ellipsis', 10]);
    expect(items(5, 10)).toEqual([1, 'start-ellipsis', 4, 5, 6, 'end-ellipsis', 10]);
    expect(items(10, 10)).toEqual([1, 'start-ellipsis', 6, 7, 8, 9, 10]);
  });

  it('keeps the same number of slots as the page moves', () => {
    for (let page = 1; page <= 20; page += 1) expect(items(page, 20)).toHaveLength(7);
  });

  it('fills a gap of one page with that page instead of an ellipsis', () => {
    expect(items(4, 10)).toEqual([1, 2, 3, 4, 5, 'end-ellipsis', 10]);
    expect(items(7, 10)).toEqual([1, 'start-ellipsis', 6, 7, 8, 9, 10]);
  });

  it('supports more siblings and boundary pages', () => {
    expect(items(10, 20, 2, 2)).toEqual([
      1,
      2,
      'start-ellipsis',
      8,
      9,
      10,
      11,
      12,
      'end-ellipsis',
      19,
      20,
    ]);
    expect(items(10, 20, 0, 1)).toEqual([1, 'start-ellipsis', 10, 'end-ellipsis', 20]);
    expect(items(10, 20, 1, 0)).toEqual(['start-ellipsis', 9, 10, 11, 'end-ellipsis']);
  });

  it('clamps out-of-range pages', () => {
    expect(items(0, 10)).toEqual(items(1, 10));
    expect(items(99, 10)).toEqual(items(10, 10));
  });
});
