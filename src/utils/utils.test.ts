import { createRef } from 'react';
import { renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import {
  clamp,
  containsTarget,
  createStrictContext,
  cx,
  formatBytes,
  getArrowDelta,
  getFocusableElements,
  getPrecision,
  getTabbableElements,
  isPrintableKey,
  isRtl,
  mergeRefs,
  snapToStep,
  toPercent,
  useMergedRefs,
} from '.';

describe('cx', () => {
  it('joins truthy values only', () => {
    expect(cx('a', false, null, undefined, 0, 'b', '')).toBe('a b');
    expect(cx()).toBe('');
  });
});

describe('refs', () => {
  it('assigns callback and object refs together', () => {
    const objectRef = createRef<string>();
    const callback = vi.fn();
    mergeRefs(objectRef, callback, undefined)('value');
    expect(objectRef.current).toBe('value');
    expect(callback).toHaveBeenCalledWith('value');
  });

  it('memoises the merged ref while inputs are stable', () => {
    const a = createRef<string>();
    const b = vi.fn();
    const { result, rerender } = renderHook(() => useMergedRefs(a, b));
    const first = result.current;
    rerender();
    expect(result.current).toBe(first);
  });
});

describe('number helpers', () => {
  it('clamps values', () => {
    expect(clamp(5, 0, 3)).toBe(3);
    expect(clamp(-1, 0, 3)).toBe(0);
    expect(clamp(2, 0, 3)).toBe(2);
  });

  it('computes precision including exponent notation', () => {
    expect(getPrecision(1)).toBe(0);
    expect(getPrecision(0.05)).toBe(2);
    expect(getPrecision(1e-7)).toBe(7);
    expect(getPrecision(Number.POSITIVE_INFINITY)).toBe(0);
  });

  it('snaps to step without floating point drift', () => {
    expect(snapToStep(0.30000000000000004, 0.1)).toBe(0.3);
    expect(snapToStep(7, 5, 1)).toBe(6);
    expect(snapToStep(7, 0)).toBe(7);
  });

  it('converts to percent and guards a zero range', () => {
    expect(toPercent(50, 0, 200)).toBe(25);
    expect(toPercent(5, 5, 5)).toBe(0);
  });

  it('formats byte sizes', () => {
    expect(formatBytes(512)).toBe('512 B');
    expect(formatBytes(2048)).toBe('2 KB');
    expect(formatBytes(1536)).toBe('1.5 KB');
    expect(formatBytes(50 * 1024 * 1024)).toBe('50 MB');
    expect(formatBytes(1024 ** 5 * 3)).toBe('3072 TB');
  });
});

describe('dom helpers', () => {
  it('finds focusable and tabbable elements, skipping hidden and disabled ones', () => {
    const container = document.createElement('div');
    container.innerHTML = `
      <button>One</button>
      <button disabled>Disabled</button>
      <a href="#x">Link</a>
      <div tabindex="-1">Programmatic</div>
      <input type="hidden" />
      <button hidden>Hidden</button>
      <button aria-hidden="true">Aria hidden</button>
      <div inert><button>Inert</button></div>
      <button style="display:none">Display none</button>
    `;
    document.body.append(container);
    expect(getFocusableElements(container).map((el) => el.textContent)).toEqual([
      'One',
      'Link',
      'Programmatic',
    ]);
    expect(getTabbableElements(container).map((el) => el.textContent)).toEqual(['One', 'Link']);
    container.remove();
  });

  it('detects right-to-left from the nearest dir attribute or the document', () => {
    const wrapper = document.createElement('div');
    wrapper.setAttribute('dir', 'rtl');
    const child = document.createElement('span');
    wrapper.append(child);
    document.body.append(wrapper);
    expect(isRtl(child)).toBe(true);
    wrapper.setAttribute('dir', 'ltr');
    expect(isRtl(child)).toBe(false);
    wrapper.remove();
    const loose = document.createElement('span');
    document.body.append(loose);
    document.documentElement.setAttribute('dir', 'rtl');
    expect(isRtl(loose)).toBe(true);
    expect(isRtl(null)).toBe(false);
    loose.remove();
  });

  it('checks whether a target sits inside any element', () => {
    const outer = document.createElement('div');
    const inner = document.createElement('span');
    outer.append(inner);
    expect(containsTarget([null, outer], inner)).toBe(true);
    expect(containsTarget([outer], document.body)).toBe(false);
    expect(containsTarget([outer], null)).toBe(false);
  });
});

describe('keyboard helpers', () => {
  it('maps arrows to deltas and flips horizontal arrows in RTL', () => {
    const element = document.createElement('div');
    document.body.append(element);
    expect(getArrowDelta('ArrowRight', 'horizontal', element)).toBe(1);
    expect(getArrowDelta('ArrowLeft', 'horizontal', element)).toBe(-1);
    expect(getArrowDelta('ArrowDown', 'horizontal', element)).toBeNull();
    expect(getArrowDelta('ArrowDown', 'vertical', element)).toBe(1);
    expect(getArrowDelta('ArrowUp', 'both', element)).toBe(-1);
    expect(getArrowDelta('ArrowRight', 'vertical', element)).toBeNull();
    expect(getArrowDelta('Enter', 'both', element)).toBeNull();
    element.setAttribute('dir', 'rtl');
    expect(getArrowDelta('ArrowRight', 'horizontal', element)).toBe(-1);
    expect(getArrowDelta('ArrowLeft', 'both', element)).toBe(1);
    element.remove();
  });

  it('identifies printable keys', () => {
    const base = { ctrlKey: false, metaKey: false, altKey: false };
    expect(isPrintableKey({ ...base, key: 'a' })).toBe(true);
    expect(isPrintableKey({ ...base, key: 'Enter' })).toBe(false);
    expect(isPrintableKey({ ...base, key: 'a', metaKey: true })).toBe(false);
  });
});

describe('createStrictContext', () => {
  it('throws a helpful error outside the provider', () => {
    const [, useThing] = createStrictContext<string>('Thing');
    vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => renderHook(() => useThing())).toThrow(
      'Thing parts must be rendered inside <Thing>.',
    );
  });
});
