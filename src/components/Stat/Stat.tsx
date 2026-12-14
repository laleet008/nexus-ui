import { createContext, useContext, type HTMLAttributes, type ReactNode, type Ref } from 'react';
import { ArrowDownIcon, ArrowUpIcon, MinusIcon } from '../../icons';
import { cx } from '../../utils/cx';
import { Skeleton } from '../Skeleton';
import { VisuallyHidden } from '../VisuallyHidden';
import { Sparkline } from './Sparkline';
import styles from './Stat.module.css';

const InGroupContext = createContext(false);

export type StatSize = 'sm' | 'md' | 'lg';

export interface StatLabels {
  increase: string;
  decrease: string;
  unchanged: string;
  /** Builds the spoken trend summary. */
  trend: (summary: { first: string; last: string; min: string; max: string }) => string;
  loading: string;
}

const DEFAULT_LABELS: StatLabels = {
  increase: 'Up',
  decrease: 'Down',
  unchanged: 'No change',
  trend: ({ first, last, min, max }) => `Trend from ${first} to ${last}, low ${min}, high ${max}.`,
  loading: 'Loading',
};

export interface StatProps extends HTMLAttributes<HTMLElement> {
  /** What is measured, in sentence case (“Monthly revenue”). */
  label: ReactNode;
  /** The figure. Numbers are formatted with `format` (compact by default). */
  value: ReactNode;
  /** Change since the comparison period, e.g. `0.124` with a percent `deltaFormat`. */
  delta?: number;
  /** The comparison period, e.g. “vs last month”. */
  deltaLabel?: ReactNode;
  /** Whether a rise is good news (revenue) or bad news (errors, churn). */
  increaseIsGood?: boolean;
  /** Series for the sparkline, oldest first. */
  trend?: readonly number[];
  /** Extra context under the value. */
  helpText?: ReactNode;
  icon?: ReactNode;
  size?: StatSize;
  variant?: 'plain' | 'card';
  loading?: boolean;
  /** BCP 47 locale for numbers. Defaults to the browser's. */
  locale?: string;
  format?: Intl.NumberFormatOptions;
  deltaFormat?: Intl.NumberFormatOptions;
  labels?: Partial<StatLabels>;
  ref?: Ref<HTMLElement>;
}

const COMPACT: Intl.NumberFormatOptions = { notation: 'compact', maximumFractionDigits: 1 };
const PERCENT: Intl.NumberFormatOptions = {
  style: 'percent',
  maximumFractionDigits: 1,
  signDisplay: 'exceptZero',
};

/**
 * One headline number with its label, change and trend. Several Stats in a
 * StatGroup form a KPI row.
 */
export function Stat({
  label,
  value,
  delta,
  deltaLabel,
  increaseIsGood = true,
  trend,
  helpText,
  icon,
  size = 'md',
  variant = 'plain',
  loading = false,
  locale,
  format = COMPACT,
  deltaFormat = PERCENT,
  labels: labelsProp,
  className,
  ref,
  ...props
}: StatProps) {
  const inGroup = useContext(InGroupContext);
  const labels = { ...DEFAULT_LABELS, ...labelsProp };
  const formatter = new Intl.NumberFormat(locale, format);
  const formattedValue = typeof value === 'number' ? formatter.format(value) : value;

  let direction: 'up' | 'down' | 'flat' | undefined;
  if (delta !== undefined) direction = delta > 0 ? 'up' : delta < 0 ? 'down' : 'flat';
  const sentiment =
    direction === undefined || direction === 'flat'
      ? 'neutral'
      : (direction === 'up') === increaseIsGood
        ? 'positive'
        : 'negative';
  const directionWord =
    direction === 'up'
      ? labels.increase
      : direction === 'down'
        ? labels.decrease
        : labels.unchanged;

  const finite = trend?.filter((point) => Number.isFinite(point)) ?? [];
  const trendSummary =
    finite.length > 1
      ? labels.trend({
          first: formatter.format(finite[0] ?? 0),
          last: formatter.format(finite.at(-1) ?? 0),
          min: formatter.format(Math.min(...finite)),
          max: formatter.format(Math.max(...finite)),
        })
      : undefined;

  const Root = inGroup ? 'div' : 'dl';
  return (
    <Root
      {...props}
      ref={ref as Ref<HTMLDListElement & HTMLDivElement>}
      className={cx(styles.stat, className)}
      data-size={size}
      data-variant={variant}
      aria-busy={loading || undefined}
    >
      <dt className={styles.label}>
        {icon && (
          <span className={styles.icon} aria-hidden="true">
            {icon}
          </span>
        )}
        {label}
      </dt>
      {loading ? (
        <dd className={styles.value}>
          <VisuallyHidden>{labels.loading}</VisuallyHidden>
          <Skeleton width="6ch" height="1em" />
        </dd>
      ) : (
        <>
          <dd className={styles.value}>{formattedValue}</dd>
          {delta !== undefined && (
            <dd className={styles.delta} data-sentiment={sentiment} data-direction={direction}>
              <span className={styles.deltaBadge}>
                {direction === 'up' && <ArrowUpIcon aria-hidden="true" />}
                {direction === 'down' && <ArrowDownIcon aria-hidden="true" />}
                {direction === 'flat' && <MinusIcon aria-hidden="true" />}
                <VisuallyHidden>{`${directionWord} `}</VisuallyHidden>
                {direction !== 'flat' &&
                  new Intl.NumberFormat(locale, { ...deltaFormat, signDisplay: 'never' }).format(
                    delta,
                  )}
              </span>
              {deltaLabel !== undefined && (
                <>
                  {' '}
                  <span className={styles.deltaLabel}>{deltaLabel}</span>
                </>
              )}
            </dd>
          )}
          {trendSummary !== undefined && (
            <dd className={styles.trend}>
              <Sparkline data={finite} area />
              <VisuallyHidden>{trendSummary}</VisuallyHidden>
            </dd>
          )}
          {helpText !== undefined && <dd className={styles.help}>{helpText}</dd>}
        </>
      )}
    </Root>
  );
}

export interface StatGroupProps extends HTMLAttributes<HTMLDListElement> {
  /** Minimum width of each stat before the row wraps. */
  minItemWidth?: string;
  /** Draw dividers between stats. */
  divided?: boolean;
  ref?: Ref<HTMLDListElement>;
}

/** A responsive row of Stats, wrapping onto more lines as space runs out. */
export function StatGroup({
  minItemWidth = '12rem',
  divided = false,
  className,
  style,
  ...props
}: StatGroupProps) {
  return (
    <InGroupContext value>
      <dl
        {...props}
        className={cx(styles.group, className)}
        data-divided={divided ? '' : undefined}
        style={{ ['--nx-stat-min' as string]: minItemWidth, ...style }}
      />
    </InGroupContext>
  );
}
