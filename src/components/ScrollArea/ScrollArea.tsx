import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ComponentPropsWithRef,
  type ReactNode,
  type Ref,
} from 'react';
import { cx } from '../../utils/cx';
import { useMergedRefs } from '../../utils/refs';
import styles from './ScrollArea.module.css';

export type ScrollOrientation = 'vertical' | 'horizontal' | 'both';

export interface ScrollAreaProps extends Omit<ComponentPropsWithRef<'div'>, 'children'> {
  /** Accessible name for the scrollable region (announced when it receives focus). */
  label: string;
  orientation?: ScrollOrientation;
  /** Maximum block size (height) before scrolling, as a CSS length. */
  maxHeight?: string;
  /** Show fading shadows on edges that have more content. */
  shadows?: boolean;
  /** Thin, token-coloured scrollbars or the platform default. */
  scrollbar?: 'thin' | 'auto';
  /** Ref to the scrolling viewport element. */
  viewportRef?: Ref<HTMLDivElement>;
  children: ReactNode;
}

interface OverflowState {
  scrollable: boolean;
  top: boolean;
  bottom: boolean;
  start: boolean;
  end: boolean;
}

const NONE: OverflowState = {
  scrollable: false,
  top: false,
  bottom: false,
  start: false,
  end: false,
};
const EPSILON = 1;

function measure(element: HTMLElement, orientation: ScrollOrientation): OverflowState {
  const vertical = orientation !== 'horizontal';
  const horizontal = orientation !== 'vertical';
  const maxY = element.scrollHeight - element.clientHeight;
  const maxX = element.scrollWidth - element.clientWidth;
  // scrollLeft is negative in RTL in modern browsers; use the magnitude.
  const x = Math.abs(element.scrollLeft);
  const state: OverflowState = {
    scrollable: (vertical && maxY > EPSILON) || (horizontal && maxX > EPSILON),
    top: vertical && element.scrollTop > EPSILON,
    bottom: vertical && element.scrollTop < maxY - EPSILON,
    start: horizontal && x > EPSILON,
    end: horizontal && x < maxX - EPSILON,
  };
  return state;
}

function sameState(a: OverflowState, b: OverflowState): boolean {
  return (
    a.scrollable === b.scrollable &&
    a.top === b.top &&
    a.bottom === b.bottom &&
    a.start === b.start &&
    a.end === b.end
  );
}

/**
 * A scrollable region with themed scrollbars and edge shadows that hint at
 * hidden content. When content overflows, the region becomes keyboard
 * focusable so it can be scrolled with arrow keys.
 */
export function ScrollArea({
  label,
  orientation = 'vertical',
  maxHeight,
  shadows = true,
  scrollbar = 'thin',
  viewportRef,
  className,
  style,
  children,
  ...props
}: ScrollAreaProps) {
  const localViewport = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const mergedViewportRef = useMergedRefs(localViewport, viewportRef);
  const [overflow, setOverflow] = useState<OverflowState>(NONE);

  const update = useCallback(() => {
    const element = localViewport.current;
    if (!element) return;
    const next = measure(element, orientation);
    setOverflow((previous) => (sameState(previous, next) ? previous : next));
  }, [orientation]);

  useEffect(() => {
    const viewport = localViewport.current;
    const content = contentRef.current;
    if (!viewport || !content) return;
    update();
    const observer = new ResizeObserver(update);
    observer.observe(viewport);
    observer.observe(content);
    return () => observer.disconnect();
  }, [update]);

  return (
    <div
      className={cx(styles.root, className)}
      data-shadows={shadows || undefined}
      data-overflow-top={overflow.top || undefined}
      data-overflow-bottom={overflow.bottom || undefined}
      data-overflow-start={overflow.start || undefined}
      data-overflow-end={overflow.end || undefined}
      style={{ ...(maxHeight ? { '--nx-scroll-max': maxHeight } : {}), ...style }}
      {...props}
    >
      <div
        ref={mergedViewportRef}
        className={styles.viewport}
        data-orientation={orientation}
        data-scrollbar={scrollbar}
        role="region"
        aria-label={label}
        tabIndex={overflow.scrollable ? 0 : undefined}
        onScroll={update}
      >
        <div ref={contentRef} className={styles.content} data-orientation={orientation}>
          {children}
        </div>
      </div>
    </div>
  );
}
