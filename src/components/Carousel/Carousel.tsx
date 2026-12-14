import {
  Children,
  createContext,
  isValidElement,
  useContext,
  useEffect,
  useEffectEvent,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type HTMLAttributes,
  type PointerEvent,
  type Ref,
} from 'react';
import { useControllableState, usePrefersReducedMotion } from '../../hooks';
import { ChevronLeftIcon, ChevronRightIcon } from '../../icons';
import { cx } from '../../utils/cx';
import { clamp } from '../../utils/number';
import styles from './Carousel.module.css';

export interface CarouselLabels {
  previous: string;
  next: string;
  pause: string;
  play: string;
  /** Name of each slide, e.g. “2 of 5”. */
  slide: (position: number, total: number) => string;
  /** Name of each indicator button. */
  goTo: (position: number) => string;
  indicators: string;
}

const DEFAULT_LABELS: CarouselLabels = {
  previous: 'Previous slide',
  next: 'Next slide',
  pause: 'Stop automatic slide show',
  play: 'Start automatic slide show',
  slide: (position, total) => `${String(position)} of ${String(total)}`,
  goTo: (position) => `Slide ${String(position)}`,
  indicators: 'Choose slide',
};

const SWIPE_THRESHOLD = 40;

interface SlideContextValue {
  label: string;
  visible: boolean;
}

const SlideContext = createContext<SlideContextValue | null>(null);

export interface CarouselProps extends Omit<HTMLAttributes<HTMLElement>, 'onChange'> {
  /** Accessible name for the carousel, e.g. “Featured trips”. */
  'aria-label': string;
  /** First visible slide (controlled). */
  index?: number;
  defaultIndex?: number;
  onIndexChange?: (index: number) => void;
  /** Slides shown side by side. */
  slidesPerView?: number;
  /** Wrap from the last slide to the first and back. */
  loop?: boolean;
  /** Advance automatically; a number sets the interval in milliseconds. Off with reduced motion. */
  autoplay?: boolean | number;
  showIndicators?: boolean;
  showControls?: boolean;
  labels?: Partial<CarouselLabels>;
  ref?: Ref<HTMLElement>;
}

/**
 * A slide show following the WAI-ARIA carousel pattern: previous/next
 * buttons, slide pickers, swipe, and an automatic rotation that stops on
 * hover or focus and can be switched off.
 */
export function Carousel({
  index: indexProp,
  defaultIndex = 0,
  onIndexChange,
  slidesPerView = 1,
  loop = false,
  autoplay = false,
  showIndicators = true,
  showControls = true,
  labels: labelsProp,
  className,
  style,
  children,
  ...props
}: CarouselProps) {
  const labels = { ...DEFAULT_LABELS, ...labelsProp };
  const id = useId();
  const slides = Children.toArray(children).filter(isValidElement);
  const perView = Math.max(1, Math.min(Math.floor(slidesPerView), slides.length || 1));
  const maxIndex = Math.max(0, slides.length - perView);
  const [rawIndex, setIndex] = useControllableState({
    value: indexProp,
    defaultValue: defaultIndex,
    onChange: onIndexChange,
  });
  const index = clamp(rawIndex, 0, maxIndex);

  const reducedMotion = usePrefersReducedMotion();
  const interval = typeof autoplay === 'number' ? autoplay : 5000;
  const [playing, setPlaying] = useState(autoplay !== false && !reducedMotion);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const rotating = playing && !hovered && !focused && maxIndex > 0;

  const go = (next: number) => {
    if (maxIndex === 0) return;
    if (loop) setIndex(((next % (maxIndex + 1)) + maxIndex + 1) % (maxIndex + 1));
    else setIndex(clamp(next, 0, maxIndex));
  };

  const advance = useEffectEvent(() => {
    go(index >= maxIndex ? 0 : index + 1);
  });
  // Restarts whenever the slide changes, so a manual move gets a full interval.
  useEffect(() => {
    if (!rotating) return undefined;
    const timer = window.setInterval(advance, interval);
    return () => {
      window.clearInterval(timer);
    };
  }, [rotating, interval, index]);

  const swipe = useRef<{ x: number; pointerId: number } | null>(null);
  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    swipe.current = { x: event.clientX, pointerId: event.pointerId };
  };
  const onPointerUp = (event: PointerEvent<HTMLDivElement>) => {
    const start = swipe.current;
    swipe.current = null;
    if (start?.pointerId !== event.pointerId) return;
    const rtl = getComputedStyle(event.currentTarget).direction === 'rtl';
    const distance = (event.clientX - start.x) * (rtl ? -1 : 1);
    if (Math.abs(distance) < SWIPE_THRESHOLD) return;
    go(distance < 0 ? index + 1 : index - 1);
  };

  const atStart = !loop && index === 0;
  const atEnd = !loop && index === maxIndex;
  const trackStyle = {
    '--nx-carousel-index': String(index),
    '--nx-carousel-per-view': String(perView),
  } as CSSProperties;

  return (
    // Pointer and focus listeners only pause rotation while the carousel is in use;
    // all interaction happens through the native buttons inside.
    // eslint-disable-next-line jsx-a11y/no-static-element-interactions
    <section
      aria-roledescription="carousel"
      {...props}
      className={cx(styles.carousel, className)}
      style={style}
      onPointerEnter={(event) => {
        if (event.pointerType === 'mouse') setHovered(true);
      }}
      onPointerLeave={() => {
        setHovered(false);
      }}
      onFocus={() => {
        setFocused(true);
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false);
      }}
    >
      {(showControls || autoplay !== false) && (
        <div className={styles.controls}>
          {autoplay !== false && (
            <button
              type="button"
              className={styles.control}
              aria-label={playing ? labels.pause : labels.play}
              onClick={() => {
                setPlaying((value) => !value);
              }}
            >
              <span
                className={styles.playIcon}
                data-playing={playing ? '' : undefined}
                aria-hidden="true"
              />
            </button>
          )}
          {showControls && (
            <>
              <button
                type="button"
                className={styles.control}
                aria-label={labels.previous}
                aria-controls={id}
                disabled={atStart || maxIndex === 0}
                onClick={() => {
                  go(index - 1);
                }}
              >
                <ChevronLeftIcon className={styles.flip} aria-hidden="true" />
              </button>
              <button
                type="button"
                className={styles.control}
                aria-label={labels.next}
                aria-controls={id}
                disabled={atEnd || maxIndex === 0}
                onClick={() => {
                  go(index + 1);
                }}
              >
                <ChevronRightIcon className={styles.flip} aria-hidden="true" />
              </button>
            </>
          )}
        </div>
      )}
      <div
        className={styles.viewport}
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
        onPointerCancel={() => {
          swipe.current = null;
        }}
      >
        <div
          id={id}
          className={styles.track}
          style={trackStyle}
          aria-live={rotating ? 'off' : 'polite'}
        >
          {slides.map((slide, position) => (
            <SlideContext
              key={slide.key ?? position}
              value={{
                label: labels.slide(position + 1, slides.length),
                visible: position >= index && position < index + perView,
              }}
            >
              {slide}
            </SlideContext>
          ))}
        </div>
      </div>
      {showIndicators && maxIndex > 0 && (
        <div role="group" aria-label={labels.indicators} className={styles.indicators}>
          {Array.from({ length: maxIndex + 1 }, (_, position) => (
            <button
              key={position}
              type="button"
              className={styles.indicator}
              aria-label={labels.goTo(position + 1)}
              aria-current={position === index || undefined}
              aria-controls={id}
              onClick={() => {
                go(position);
              }}
            />
          ))}
        </div>
      )}
    </section>
  );
}

export interface CarouselSlideProps extends HTMLAttributes<HTMLDivElement> {
  ref?: Ref<HTMLDivElement>;
}

/** One slide. Off-screen slides are inert, so their links are skipped by Tab. */
export function CarouselSlide({ className, ...props }: CarouselSlideProps) {
  const context = useContext(SlideContext);
  if (!context) throw new Error('CarouselSlide must be rendered inside <Carousel>.');
  return (
    <div
      role="group"
      aria-roledescription="slide"
      aria-label={context.label}
      {...props}
      className={cx(styles.slide, className)}
      inert={!context.visible}
      aria-hidden={!context.visible || undefined}
    />
  );
}
