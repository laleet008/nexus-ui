import {
  useRef,
  useState,
  type ComponentPropsWithRef,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
} from 'react';
import { useControllableState } from '../../hooks/useControllableState';
import { cx } from '../../utils/cx';
import { isRtl } from '../../utils/dom';
import { clamp, snapToStep, toPercent } from '../../utils/number';
import { useFormField } from '../FormField';
import styles from './Slider.module.css';

export type SliderValue = number | number[];

export interface SliderMark {
  value: number;
  label?: string;
}

export interface SliderProps<V extends SliderValue = number> extends Omit<
  ComponentPropsWithRef<'div'>,
  'defaultValue' | 'onChange' | 'dir'
> {
  /** A number for one thumb, or an array for a range (one thumb per entry). */
  value?: V;
  defaultValue?: V;
  /** Called continuously while dragging or pressing keys. */
  onValueChange?: (value: V) => void;
  /** Called when the user finishes an interaction (pointer up, key press). */
  onValueCommit?: (value: V) => void;
  min?: number;
  max?: number;
  step?: number;
  /** Step for Page Up / Page Down. Defaults to a tenth of the range. */
  largeStep?: number;
  /** Minimum number of steps between range thumbs. */
  minStepsBetweenThumbs?: number;
  orientation?: 'horizontal' | 'vertical';
  disabled?: boolean;
  size?: 'sm' | 'md';
  /** Accessible name when there is no FormField label. */
  label?: string;
  /** Accessible names per thumb, e.g. ["Minimum price", "Maximum price"]. */
  thumbLabels?: string[];
  /** Formats values for aria-valuetext and visible labels. */
  formatValue?: (value: number) => string;
  /** Tick marks along the track. */
  marks?: SliderMark[];
  /** Show the current value above each thumb. */
  showValue?: boolean;
  /** Submit values with a form through hidden inputs. */
  name?: string;
}

function toArray(value: SliderValue): number[] {
  return Array.isArray(value) ? value : [value];
}

/**
 * Selects a value, or a range with several thumbs, by dragging or with the
 * keyboard. Follows the WAI-ARIA slider and multi-thumb slider patterns.
 */
export function Slider<V extends SliderValue = number>({
  value,
  defaultValue,
  onValueChange,
  onValueCommit,
  min = 0,
  max = 100,
  step = 1,
  largeStep,
  minStepsBetweenThumbs = 0,
  orientation = 'horizontal',
  disabled = false,
  size = 'md',
  label,
  thumbLabels,
  formatValue = String,
  marks,
  showValue = false,
  name,
  className,
  style,
  ...props
}: SliderProps<V>) {
  const field = useFormField();
  const trackRef = useRef<HTMLDivElement>(null);
  const thumbRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const initial = (defaultValue ?? min) as V;
  const [current, setCurrent] = useControllableState<V>({
    value,
    defaultValue: initial,
    onChange: onValueChange,
  });
  const isRange = Array.isArray(value ?? defaultValue);
  const values = toArray(current);
  const [activeThumb, setActiveThumb] = useState<number | null>(null);
  const bigStep = largeStep ?? Math.max(step, snapToStep((max - min) / 10, step));
  const minGap = minStepsBetweenThumbs * step;
  const isDisabled = disabled || (field?.disabled ?? false);
  const vertical = orientation === 'vertical';

  function fromArray(next: number[]): V {
    return (isRange ? next : (next[0] ?? min)) as V;
  }

  function constrain(index: number, raw: number, list: number[]): number {
    const lower = index > 0 ? (list[index - 1] ?? min) + minGap : min;
    const upper = index < list.length - 1 ? (list[index + 1] ?? max) - minGap : max;
    return clamp(snapToStep(raw, step, min), Math.max(min, lower), Math.min(max, upper));
  }

  function updateThumb(index: number, raw: number): number[] {
    const next = [...values];
    next[index] = constrain(index, raw, values);
    if (next[index] !== values[index]) setCurrent(fromArray(next));
    return next;
  }

  function valueFromPointer(event: PointerEvent<HTMLElement>): number {
    const track = trackRef.current;
    if (!track) return min;
    const rect = track.getBoundingClientRect();
    let ratio: number;
    if (vertical) {
      ratio = rect.height === 0 ? 0 : (rect.bottom - event.clientY) / rect.height;
    } else {
      ratio = rect.width === 0 ? 0 : (event.clientX - rect.left) / rect.width;
      if (isRtl(track)) ratio = 1 - ratio;
    }
    return min + clamp(ratio, 0, 1) * (max - min);
  }

  function closestThumb(raw: number): number {
    let best = 0;
    let bestDistance = Number.POSITIVE_INFINITY;
    values.forEach((thumbValue, index) => {
      const distance = Math.abs(thumbValue - raw);
      // Prefer the later thumb when stacked at the same value and moving up.
      if (distance < bestDistance || (distance === bestDistance && raw > thumbValue)) {
        best = index;
        bestDistance = distance;
      }
    });
    return best;
  }

  function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
    if (isDisabled || event.button !== 0) return;
    event.preventDefault();
    const raw = valueFromPointer(event);
    const index = closestThumb(raw);
    setActiveThumb(index);
    updateThumb(index, raw);
    thumbRefs.current[index]?.focus();
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    if (activeThumb === null) return;
    updateThumb(activeThumb, valueFromPointer(event));
  }

  function handlePointerUp(event: PointerEvent<HTMLDivElement>) {
    if (activeThumb === null) return;
    const next = updateThumb(activeThumb, valueFromPointer(event));
    setActiveThumb(null);
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    onValueCommit?.(fromArray(next));
  }

  function handleKeyDown(event: KeyboardEvent<HTMLSpanElement>, index: number) {
    if (isDisabled) return;
    const thumbValue = values[index] ?? min;
    const flip = !vertical && isRtl(event.currentTarget) ? -1 : 1;
    const deltas: Record<string, number> = {
      ArrowRight: step * flip,
      ArrowUp: step,
      ArrowLeft: -step * flip,
      ArrowDown: -step,
      PageUp: bigStep,
      PageDown: -bigStep,
    };
    let target: number | null = null;
    if (event.key in deltas) target = thumbValue + (deltas[event.key] ?? 0);
    else if (event.key === 'Home') target = min;
    else if (event.key === 'End') target = max;
    if (target === null) return;
    event.preventDefault();
    const next = updateThumb(index, target);
    onValueCommit?.(fromArray(next));
  }

  const percents = values.map((thumbValue) => toPercent(thumbValue, min, max));
  const rangeStart = isRange ? Math.min(...percents) : 0;
  const rangeEnd = Math.max(...percents);
  const labelledBy = label ? undefined : field?.labelId;

  return (
    <div
      className={cx(styles.root, className)}
      data-orientation={orientation}
      data-size={size}
      data-disabled={isDisabled || undefined}
      data-dragging={activeThumb !== null || undefined}
      style={style}
      {...props}
    >
      <div
        ref={trackRef}
        className={styles.control}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
      >
        <div className={styles.track}>
          <div
            className={styles.range}
            style={
              {
                '--nx-slider-start': `${String(rangeStart)}%`,
                '--nx-slider-end': `${String(100 - rangeEnd)}%`,
              } as CSSProperties
            }
          />
        </div>
        {marks?.map((mark) => (
          <span
            key={mark.value}
            className={styles.mark}
            data-active={
              mark.value >= (isRange ? Math.min(...values) : min) &&
              mark.value <= Math.max(...values)
                ? true
                : undefined
            }
            style={
              { '--nx-slider-pos': `${String(toPercent(mark.value, min, max))}%` } as CSSProperties
            }
            aria-hidden="true"
          >
            {mark.label && <span className={styles.markLabel}>{mark.label}</span>}
          </span>
        ))}
        {values.map((thumbValue, index) => {
          const thumbLabel = thumbLabels?.[index] ?? label;
          const lower = index > 0 ? (values[index - 1] ?? min) + minGap : min;
          const upper = index < values.length - 1 ? (values[index + 1] ?? max) - minGap : max;
          return (
            <span
              key={index}
              ref={(node) => {
                thumbRefs.current[index] = node;
              }}
              role="slider"
              tabIndex={isDisabled ? -1 : 0}
              className={styles.thumb}
              data-active={activeThumb === index || undefined}
              aria-label={thumbLabel}
              aria-labelledby={thumbLabel ? undefined : labelledBy}
              aria-valuemin={lower}
              aria-valuemax={upper}
              aria-valuenow={thumbValue}
              aria-valuetext={formatValue(thumbValue)}
              aria-orientation={orientation}
              aria-disabled={isDisabled || undefined}
              aria-describedby={field?.descriptionId}
              style={{ '--nx-slider-pos': `${String(percents[index] ?? 0)}%` } as CSSProperties}
              onKeyDown={(event) => handleKeyDown(event, index)}
            >
              {showValue && (
                <span className={styles.bubble} aria-hidden="true">
                  {formatValue(thumbValue)}
                </span>
              )}
            </span>
          );
        })}
      </div>
      {name &&
        values.map((thumbValue, index) => (
          <input
            key={index}
            type="hidden"
            name={isRange ? `${name}[${String(index)}]` : name}
            value={thumbValue}
          />
        ))}
    </div>
  );
}
