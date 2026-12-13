import {
  arrow,
  autoUpdate,
  flip,
  offset,
  shift,
  size,
  useFloating,
  type Placement,
} from '@floating-ui/react-dom';
import { useMemo, type RefObject } from 'react';

export type { Placement };

export interface FloatingPositionOptions {
  open: boolean;
  placement?: Placement | undefined;
  /** Gap between reference and floating element, in px. */
  gap?: number | undefined;
  /** Make the floating element at least as wide as the reference. */
  matchWidth?: boolean | undefined;
  /** Constrain height to the space available in the viewport. */
  fitViewport?: boolean | undefined;
  arrowRef?: RefObject<Element | null> | undefined;
}

const VIEWPORT_PADDING = 8;
const MIN_HEIGHT = 120;

/**
 * Positions a floating element next to a reference with Floating UI.
 * Flips and shifts to stay in view and keeps updating while open.
 */
export function useFloatingPosition({
  open,
  placement = 'bottom-start',
  gap = 6,
  matchWidth = false,
  fitViewport = true,
  arrowRef,
}: FloatingPositionOptions) {
  const middleware = useMemo(
    () => [
      offset(gap),
      flip({ padding: VIEWPORT_PADDING }),
      shift({ padding: VIEWPORT_PADDING }),
      size({
        padding: VIEWPORT_PADDING,
        apply({ rects, elements, availableHeight }) {
          if (fitViewport) {
            elements.floating.style.maxHeight = `${String(Math.max(MIN_HEIGHT, availableHeight))}px`;
          }
          if (matchWidth) {
            elements.floating.style.minWidth = `${String(rects.reference.width)}px`;
          }
        },
      }),
      ...(arrowRef ? [arrow({ element: arrowRef, padding: VIEWPORT_PADDING })] : []),
    ],
    [arrowRef, fitViewport, gap, matchWidth],
  );

  return useFloating({
    open,
    placement,
    strategy: 'absolute',
    middleware,
    whileElementsMounted: autoUpdate,
  });
}
