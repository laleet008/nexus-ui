import {
  useLayoutEffect,
  useRef,
  type HTMLAttributes,
  type MouseEvent,
  type ReactNode,
  type Ref,
} from 'react';
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  ChevronsLeftIcon,
  ChevronsRightIcon,
} from '../../icons';
import { useControllableState } from '../../hooks/useControllableState';
import { cx } from '../../utils/cx';
import { focusElement } from '../../utils/dom';
import { useMergedRefs } from '../../utils/refs';
import { getPaginationItems } from './getPaginationItems';
import styles from './Pagination.module.css';

export type PaginationSize = 'sm' | 'md' | 'lg';
export type PaginationVariant = 'outline' | 'ghost';

export interface PaginationLabels {
  previous: string;
  next: string;
  first: string;
  last: string;
  page: (page: number) => string;
  /** Visible text of the compact layout, e.g. "Page 3 of 10". */
  summary: (page: number, totalPages: number) => string;
}

const DEFAULT_LABELS: PaginationLabels = {
  previous: 'Previous page',
  next: 'Next page',
  first: 'First page',
  last: 'Last page',
  page: (page) => `Page ${String(page)}`,
  summary: (page, total) => `Page ${String(page)} of ${String(total)}`,
};

export interface PaginationProps extends Omit<HTMLAttributes<HTMLElement>, 'onChange'> {
  totalPages: number;
  /** Current page, starting at 1. */
  page?: number;
  defaultPage?: number;
  onPageChange?: (page: number) => void;
  /** Pages shown either side of the current one. */
  siblingCount?: number;
  /** Pages always shown at each end. */
  boundaryCount?: number;
  /** Show buttons for the first and last pages. */
  showFirstLast?: boolean;
  /** `compact` shows only previous/next and “Page 3 of 10”. */
  layout?: 'full' | 'compact';
  size?: PaginationSize;
  variant?: PaginationVariant;
  /** Render pages as links to these URLs (for crawlable, shareable pages). */
  getPageHref?: (page: number) => string;
  disabled?: boolean;
  labels?: Partial<PaginationLabels>;
  ref?: Ref<HTMLElement>;
}

interface PageControlProps {
  page: number | null;
  href: string | undefined;
  label: string;
  current?: boolean;
  disabled: boolean;
  className?: string;
  onSelect: (page: number, event: MouseEvent<HTMLElement>) => void;
  children: ReactNode;
}

/** A page button, or a link when pages have URLs. Disabled links lose their href. */
function PageControl({
  page,
  href,
  label,
  current = false,
  disabled,
  className,
  onSelect,
  children,
}: PageControlProps) {
  const common = {
    className: cx(styles.control, className),
    'aria-label': label,
    'aria-current': current ? ('page' as const) : undefined,
    'data-page': page ?? undefined,
    onClick: (event: MouseEvent<HTMLElement>) => {
      if (disabled || page === null) {
        event.preventDefault();
        return;
      }
      onSelect(page, event);
    },
  };
  if (href !== undefined) {
    return (
      <a
        {...common}
        href={disabled ? undefined : href}
        aria-disabled={disabled || undefined}
        role={disabled ? 'link' : undefined}
      >
        {children}
      </a>
    );
  }
  return (
    <button {...common} type="button" disabled={disabled}>
      {children}
    </button>
  );
}

/**
 * Moves between pages of a long list or table. Shows a window of pages
 * around the current one, and switches to a compact layout in narrow spaces.
 */
export function Pagination({
  totalPages,
  page: pageProp,
  defaultPage = 1,
  onPageChange,
  siblingCount = 1,
  boundaryCount = 1,
  showFirstLast = false,
  layout = 'full',
  size = 'md',
  variant = 'outline',
  getPageHref,
  disabled = false,
  labels: labelsProp,
  className,
  ref,
  'aria-label': ariaLabel = 'Pagination',
  ...props
}: PaginationProps) {
  const [rawPage, setPage] = useControllableState({
    value: pageProp,
    defaultValue: defaultPage,
    onChange: onPageChange,
  });
  const total = Math.max(totalPages, 1);
  const page = Math.min(Math.max(rawPage, 1), total);
  const labels = { ...DEFAULT_LABELS, ...labelsProp };
  const navRef = useRef<HTMLElement>(null);
  const mergedRef = useMergedRefs(navRef, ref);
  const restoreFocus = useRef(false);

  // The pressed control can become disabled (Previous on reaching page 1),
  // which drops focus; move it to the current page instead.
  useLayoutEffect(() => {
    if (!restoreFocus.current) return;
    restoreFocus.current = false;
    const nav = navRef.current;
    const active = document.activeElement;
    if (!nav || (active && nav.contains(active) && !(active as HTMLButtonElement).disabled)) return;
    focusElement(
      nav.querySelector<HTMLElement>('[aria-current="page"]') ??
        nav.querySelector<HTMLElement>('button:not(:disabled), a[href]'),
    );
  }, [page]);

  const select = (next: number, event: MouseEvent<HTMLElement>) => {
    if (next === page) return;
    restoreFocus.current = navRef.current?.contains(event.currentTarget) ?? false;
    setPage(next);
  };

  const href = (target: number) => getPageHref?.(target);
  const atStart = disabled || page <= 1;
  const atEnd = disabled || page >= total;

  const edge = (
    target: number,
    label: string,
    isDisabled: boolean,
    icon: ReactNode,
    key: string,
  ) => (
    <li key={key} className={styles.item}>
      <PageControl
        page={target}
        href={href(target)}
        label={label}
        disabled={isDisabled}
        className={styles.step}
        onSelect={select}
      >
        {icon}
      </PageControl>
    </li>
  );

  const pages = getPaginationItems({ page, totalPages: total, siblingCount, boundaryCount });

  return (
    <nav
      {...props}
      ref={mergedRef}
      aria-label={ariaLabel}
      className={cx(styles.pagination, className)}
      data-size={size}
      data-variant={variant}
      data-layout={layout}
    >
      <ul className={styles.list}>
        {showFirstLast &&
          edge(1, labels.first, atStart, <ChevronsLeftIcon data-directional="" />, 'first')}
        {edge(page - 1, labels.previous, atStart, <ChevronLeftIcon data-directional="" />, 'prev')}
        {layout === 'full' &&
          pages.map((item) =>
            typeof item === 'number' ? (
              <li key={item} className={cx(styles.item, styles.pageItem)}>
                <PageControl
                  page={item}
                  href={href(item)}
                  label={labels.page(item)}
                  current={item === page}
                  disabled={disabled}
                  onSelect={select}
                >
                  {item}
                </PageControl>
              </li>
            ) : (
              <li
                key={item}
                className={cx(styles.item, styles.pageItem, styles.ellipsis)}
                aria-hidden="true"
              >
                …
              </li>
            ),
          )}
        {/* Shown instead of the page list in compact layouts and narrow containers. */}
        <li className={cx(styles.item, styles.summary)}>{labels.summary(page, total)}</li>
        {edge(page + 1, labels.next, atEnd, <ChevronRightIcon data-directional="" />, 'next')}
        {showFirstLast &&
          edge(total, labels.last, atEnd, <ChevronsRightIcon data-directional="" />, 'last')}
      </ul>
    </nav>
  );
}
