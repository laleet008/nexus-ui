import { isRtl } from './dom';

export type Orientation = 'horizontal' | 'vertical';

/**
 * Converts an arrow key to a logical movement, flipping horizontal
 * arrows in right-to-left contexts. Returns null for other keys.
 */
export function getArrowDelta(
  key: string,
  orientation: Orientation | 'both',
  element: Element | null,
): -1 | 1 | null {
  const rtl = isRtl(element);
  const horizontal = orientation === 'horizontal' || orientation === 'both';
  const vertical = orientation === 'vertical' || orientation === 'both';
  switch (key) {
    case 'ArrowRight':
      return horizontal ? (rtl ? -1 : 1) : null;
    case 'ArrowLeft':
      return horizontal ? (rtl ? 1 : -1) : null;
    case 'ArrowDown':
      return vertical ? 1 : null;
    case 'ArrowUp':
      return vertical ? -1 : null;
    default:
      return null;
  }
}

/** True for a single printable character without command modifiers. */
export function isPrintableKey(event: {
  key: string;
  ctrlKey: boolean;
  metaKey: boolean;
  altKey: boolean;
}): boolean {
  return event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey;
}
