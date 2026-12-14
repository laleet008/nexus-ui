import { useId, type CSSProperties, type HTMLAttributes, type ReactNode, type Ref } from 'react';
import shared from '../../styles/shared.module.css';
import { cx } from '../../utils/cx';
import type { StatusTone } from '../../utils/tones';
import styles from './Progress.module.css';

export type ProgressSize = 'sm' | 'md' | 'lg';

interface ProgressBaseProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** Current value; leave undefined for an indeterminate (unknown) amount. */
  value?: number;
  min?: number;
  max?: number;
  /** Visible label; also names the progress bar. */
  label?: ReactNode;
  /** Show the formatted value next to the label. */
  showValue?: boolean;
  /** Text for the value, read by screen readers and shown with `showValue`. */
  formatValue?: (value: number, percent: number) => string;
  tone?: StatusTone;
  size?: ProgressSize;
  ref?: Ref<HTMLDivElement>;
}

const defaultFormat = (_value: number, percent: number) => `${String(Math.round(percent))}%`;

function useProgress({
  value,
  min = 0,
  max = 100,
  formatValue = defaultFormat,
}: Pick<ProgressBaseProps, 'value' | 'min' | 'max' | 'formatValue'>) {
  const indeterminate = value === undefined;
  const clamped = indeterminate ? min : Math.min(Math.max(value, min), max);
  const percent = max > min ? ((clamped - min) / (max - min)) * 100 : 0;
  const text = indeterminate ? undefined : formatValue(clamped, percent);
  return {
    indeterminate,
    percent,
    text,
    aria: {
      role: 'progressbar' as const,
      'aria-valuemin': min,
      'aria-valuemax': max,
      'aria-valuenow': indeterminate ? undefined : clamped,
      'aria-valuetext': text,
    },
  };
}

export type ProgressProps = ProgressBaseProps;

/**
 * Shows how much of a task is done: a bar that fills, or a moving stripe
 * when the amount is unknown.
 */
export function Progress({
  value,
  min,
  max,
  label,
  showValue = false,
  formatValue,
  tone = 'accent',
  size = 'md',
  className,
  'aria-label': ariaLabel,
  ...props
}: ProgressProps) {
  const labelId = useId();
  const progress = useProgress({ value, min, max, formatValue });
  return (
    <div className={cx(shared.toned, styles.root, className)} data-tone={tone} data-size={size}>
      {(label || (showValue && progress.text)) && (
        <div className={styles.header}>
          {label && (
            <span id={labelId} className={styles.label}>
              {label}
            </span>
          )}
          {showValue && progress.text && (
            <span className={styles.value} aria-hidden="true">
              {progress.text}
            </span>
          )}
        </div>
      )}
      <div
        {...props}
        {...progress.aria}
        aria-label={ariaLabel}
        aria-labelledby={label && !ariaLabel ? labelId : undefined}
        className={styles.track}
        data-indeterminate={progress.indeterminate || undefined}
      >
        <div
          className={styles.fill}
          style={{ '--nx-progress-percent': `${String(progress.percent)}%` } as CSSProperties}
        />
      </div>
    </div>
  );
}

export interface ProgressCircleProps extends ProgressBaseProps {
  /** Show the value inside the circle (md and lg sizes). */
  showValue?: boolean;
}

const RADIUS = 20;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

/** Circular progress for compact spaces such as cards and upload rows. */
export function ProgressCircle({
  value,
  min,
  max,
  label,
  showValue = false,
  formatValue,
  tone = 'accent',
  size = 'md',
  className,
  'aria-label': ariaLabel,
  ...props
}: ProgressCircleProps) {
  const labelId = useId();
  const progress = useProgress({ value, min, max, formatValue });
  const offset = CIRCUMFERENCE * (1 - progress.percent / 100);
  return (
    <div
      className={cx(shared.toned, styles.circleRoot, className)}
      data-tone={tone}
      data-size={size}
    >
      <div
        {...props}
        {...progress.aria}
        aria-label={ariaLabel}
        aria-labelledby={label && !ariaLabel ? labelId : undefined}
        className={styles.circle}
        data-indeterminate={progress.indeterminate || undefined}
      >
        <svg viewBox="0 0 48 48" className={styles.svg} aria-hidden="true">
          <circle className={styles.circleTrack} cx="24" cy="24" r={RADIUS} />
          <circle
            className={styles.circleFill}
            cx="24"
            cy="24"
            r={RADIUS}
            strokeDasharray={CIRCUMFERENCE}
            strokeDashoffset={progress.indeterminate ? CIRCUMFERENCE * 0.7 : offset}
          />
        </svg>
        {showValue && progress.text && (
          <span className={styles.circleValue} aria-hidden="true">
            {progress.text}
          </span>
        )}
      </div>
      {label && (
        <span id={labelId} className={styles.label}>
          {label}
        </span>
      )}
    </div>
  );
}
