import type { Ref, SVGAttributes } from 'react';
import { cx } from '../../utils/cx';
import styles from './Stat.module.css';

export interface SparklineProps extends Omit<SVGAttributes<SVGSVGElement>, 'values'> {
  /** The series, oldest first. Non-finite values are skipped. */
  data: readonly number[];
  /** Drawing size in pixels; the SVG scales to its box. */
  width?: number;
  height?: number;
  /** Fill the area under the line with a light wash. */
  area?: boolean;
  ref?: Ref<SVGSVGElement>;
}

/** Points for a sparkline, inset so the stroke and end marker are never clipped. */
export function sparklinePoints(
  data: readonly number[],
  width: number,
  height: number,
  inset: number,
): { x: number; y: number }[] {
  const values = data.filter((value) => Number.isFinite(value));
  if (values.length === 0) return [];
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min;
  const step = values.length > 1 ? (width - inset * 2) / (values.length - 1) : 0;
  return values.map((value, index) => ({
    x: values.length > 1 ? inset + index * step : width / 2,
    y: range === 0 ? height / 2 : inset + (1 - (value - min) / range) * (height - inset * 2),
  }));
}

/**
 * A tiny trend line: the series in a muted ink, the latest point in the
 * accent. It is decorative; describe the trend in text next to it.
 */
export function Sparkline({
  data,
  width = 96,
  height = 32,
  area = false,
  className,
  ...props
}: SparklineProps) {
  const inset = 4;
  const points = sparklinePoints(data, width, height, inset);
  const last = points.at(-1);
  const first = points[0];
  const line = points.map(({ x, y }) => `${x.toFixed(2)},${y.toFixed(2)}`).join(' ');
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      {...props}
      className={cx(styles.sparkline, className)}
      viewBox={`0 0 ${String(width)} ${String(height)}`}
      preserveAspectRatio="none"
    >
      {area && first && last && points.length > 1 && (
        <polygon
          className={styles.sparkArea}
          points={`${first.x.toFixed(2)},${String(height)} ${line} ${last.x.toFixed(2)},${String(height)}`}
        />
      )}
      {points.length > 1 && (
        <polyline className={styles.sparkLine} points={line} vectorEffect="non-scaling-stroke" />
      )}
      {last && <circle className={styles.sparkPoint} cx={last.x} cy={last.y} r={inset - 0.5} />}
    </svg>
  );
}
