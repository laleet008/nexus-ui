import type { HTMLAttributes, ReactNode, Ref } from 'react';
import { cx } from '../../utils/cx';
import { VisuallyHidden } from '../VisuallyHidden';
import styles from './Skeleton.module.css';

export type SkeletonAnimation = 'pulse' | 'wave' | 'none';

export interface SkeletonProps extends HTMLAttributes<HTMLSpanElement> {
  /** `text` matches a line of text, `circle` an avatar, `rect` anything else. */
  variant?: 'text' | 'rect' | 'circle';
  /** CSS length, or a number of pixels. */
  width?: number | string;
  height?: number | string;
  animation?: SkeletonAnimation;
  ref?: Ref<HTMLSpanElement>;
}

const toLength = (value: number | string | undefined) =>
  typeof value === 'number' ? `${String(value)}px` : value;

/**
 * A placeholder shape shown while content loads. Decorative: wrap a group of
 * skeletons in SkeletonGroup to tell assistive technology what is loading.
 */
export function Skeleton({
  variant = 'text',
  width,
  height,
  animation = 'wave',
  className,
  style,
  ...props
}: SkeletonProps) {
  return (
    <span
      {...props}
      aria-hidden="true"
      className={cx(styles.skeleton, className)}
      data-variant={variant}
      data-animation={animation}
      style={{ inlineSize: toLength(width), blockSize: toLength(height), ...style }}
    />
  );
}

export interface SkeletonTextProps extends Omit<SkeletonProps, 'variant' | 'height'> {
  /** Number of lines; the last one is shorter, like a paragraph. */
  lines?: number;
}

/** Several text lines, as a paragraph placeholder. */
export function SkeletonText({ lines = 3, className, width, ...props }: SkeletonTextProps) {
  return (
    <span
      className={cx(styles.text, className)}
      aria-hidden="true"
      style={{ inlineSize: toLength(width) }}
    >
      {Array.from({ length: lines }, (_, index) => (
        <Skeleton
          key={index}
          {...props}
          variant="text"
          width={index === lines - 1 && lines > 1 ? '60%' : '100%'}
        />
      ))}
    </span>
  );
}

export interface SkeletonGroupProps extends Omit<HTMLAttributes<HTMLDivElement>, 'content'> {
  /** Whether content is loading. When false, `children` are replaced by `content`. */
  loading?: boolean;
  /** Announced while loading, e.g. “Loading profile”. */
  label?: string;
  /** The real content, shown when loading ends. */
  content?: ReactNode;
  ref?: Ref<HTMLDivElement>;
  children: ReactNode;
}

/**
 * Wraps skeletons: marks the area busy and gives it a spoken label while
 * loading, then swaps in the real content.
 */
export function SkeletonGroup({
  loading = true,
  label = 'Loading',
  content,
  className,
  children,
  ...props
}: SkeletonGroupProps) {
  return (
    <div {...props} aria-busy={loading || undefined} className={cx(styles.group, className)}>
      {loading ? (
        <>
          <VisuallyHidden>{label}</VisuallyHidden>
          {children}
        </>
      ) : (
        content
      )}
    </div>
  );
}
