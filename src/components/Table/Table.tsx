import {
  Children,
  createContext,
  useContext,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type HTMLAttributes,
  type ReactNode,
  type Ref,
  type TdHTMLAttributes,
  type ThHTMLAttributes,
} from 'react';
import { useResizeObserver } from '../../hooks';
import { ArrowDownIcon, ArrowUpIcon, SortIcon } from '../../icons';
import { cx } from '../../utils/cx';
import { Skeleton } from '../Skeleton';
import { VisuallyHidden } from '../VisuallyHidden';
import styles from './Table.module.css';
import type { SortDirection } from './useTableSort';

export type TableVariant = 'plain' | 'striped' | 'bordered';
export type TableDensity = 'compact' | 'regular' | 'relaxed';

const TableSectionContext = createContext<'head' | 'body' | 'foot'>('body');

export interface TableProps extends HTMLAttributes<HTMLTableElement> {
  /** Describes the table; also names its scroll region. Strongly recommended. */
  caption?: ReactNode;
  /** Keep the caption for screen readers only. */
  captionHidden?: boolean;
  variant?: TableVariant;
  density?: TableDensity;
  /** Header row stays visible while the table scrolls vertically (needs a max height). */
  stickyHeader?: boolean;
  /** First column stays visible while the table scrolls sideways. */
  stickyFirstColumn?: boolean;
  /** Highlight rows on hover. */
  hoverable?: boolean;
  /** Max height of the scroll area, e.g. `24rem`, for sticky headers. */
  maxHeight?: string;
  /** Props for the scrolling wrapper. */
  containerProps?: HTMLAttributes<HTMLDivElement>;
  ref?: Ref<HTMLTableElement>;
}

/**
 * A semantic data table. It scrolls inside its own region when it is wider
 * or taller than the space, and that region becomes focusable so keyboard
 * users can scroll it.
 */
export function Table({
  caption,
  captionHidden = false,
  variant = 'plain',
  density = 'regular',
  stickyHeader = false,
  stickyFirstColumn = false,
  hoverable = false,
  maxHeight,
  containerProps,
  className,
  children,
  ...props
}: TableProps) {
  const captionId = useId();
  const containerRef = useRef<HTMLDivElement>(null);
  const [scrollable, setScrollable] = useState(false);
  useResizeObserver(containerRef, (_, element) => {
    setScrollable(
      element.scrollWidth > element.clientWidth || element.scrollHeight > element.clientHeight,
    );
  });

  return (
    <div
      {...containerProps}
      ref={containerRef}
      className={cx(styles.container, containerProps?.className)}
      style={{ '--nx-table-max-height': maxHeight, ...containerProps?.style } as CSSProperties}
      {...(scrollable && {
        role: 'region',
        tabIndex: 0,
        'aria-labelledby': caption === undefined ? undefined : captionId,
      })}
    >
      <table
        {...props}
        className={cx(styles.table, className)}
        data-variant={variant}
        data-density={density}
        data-sticky-header={stickyHeader ? '' : undefined}
        data-sticky-column={stickyFirstColumn ? '' : undefined}
        data-hoverable={hoverable ? '' : undefined}
      >
        {caption !== undefined && (
          <caption id={captionId} className={styles.caption}>
            {captionHidden ? <VisuallyHidden>{caption}</VisuallyHidden> : caption}
          </caption>
        )}
        {children}
      </table>
    </div>
  );
}

interface SectionProps extends HTMLAttributes<HTMLTableSectionElement> {
  ref?: Ref<HTMLTableSectionElement>;
}

export function TableHead({ className, ...props }: SectionProps) {
  return (
    <TableSectionContext value="head">
      <thead {...props} className={cx(styles.head, className)} />
    </TableSectionContext>
  );
}

export interface TableBodyProps extends SectionProps {
  /** Number of columns, needed to span the loading and empty rows. */
  columns?: number;
  /** Show skeleton rows instead of the children. */
  loading?: boolean;
  loadingRows?: number;
  loadingLabel?: string;
  /** Shown in a full-width row when there are no rows. */
  emptyState?: ReactNode;
}

export function TableBody({
  columns = 1,
  loading = false,
  loadingRows = 3,
  loadingLabel = 'Loading',
  emptyState,
  className,
  children,
  ...props
}: TableBodyProps) {
  const hasRows = Children.toArray(children).length > 0;
  let content: ReactNode = children;
  if (loading) {
    content = Array.from({ length: loadingRows }, (_, row) => (
      <tr key={row} className={styles.row}>
        {Array.from({ length: columns }, (__, column) => (
          <td key={column} className={styles.cell}>
            {row === 0 && column === 0 && <VisuallyHidden>{loadingLabel}</VisuallyHidden>}
            <Skeleton width={column === 0 ? '70%' : '50%'} />
          </td>
        ))}
      </tr>
    ));
  } else if (!hasRows && emptyState !== undefined) {
    content = (
      <tr>
        <td colSpan={columns} className={cx(styles.cell, styles.empty)}>
          {emptyState}
        </td>
      </tr>
    );
  }
  return (
    <TableSectionContext value="body">
      <tbody {...props} className={cx(styles.body, className)} aria-busy={loading || undefined}>
        {content}
      </tbody>
    </TableSectionContext>
  );
}

export function TableFoot({ className, ...props }: SectionProps) {
  return (
    <TableSectionContext value="foot">
      <tfoot {...props} className={cx(styles.foot, className)} />
    </TableSectionContext>
  );
}

export interface TableRowProps extends HTMLAttributes<HTMLTableRowElement> {
  /** Highlights the row; pair it with a checked checkbox or other text. */
  selected?: boolean;
  ref?: Ref<HTMLTableRowElement>;
}

export function TableRow({ selected = false, className, ...props }: TableRowProps) {
  return (
    <tr
      {...props}
      className={cx(styles.row, className)}
      data-selected={selected ? '' : undefined}
    />
  );
}

export type CellAlign = 'start' | 'center' | 'end';

export interface TableHeaderCellProps extends Omit<
  ThHTMLAttributes<HTMLTableCellElement>,
  'align'
> {
  align?: CellAlign;
  /** Right-aligned tabular figures. */
  numeric?: boolean;
  /** Makes the header a sort button. `none` means sortable but not sorted. */
  sortDirection?: SortDirection | 'none';
  onSort?: () => void;
  ref?: Ref<HTMLTableCellElement>;
}

/**
 * A column or row header. In the head it gets `scope="col"`; elsewhere
 * `scope="row"`. With `onSort` it holds a button and reports `aria-sort`.
 */
export function TableHeaderCell({
  align,
  numeric = false,
  sortDirection,
  onSort,
  scope,
  className,
  children,
  ...props
}: TableHeaderCellProps) {
  const section = useContext(TableSectionContext);
  const sortable = onSort !== undefined;
  const direction = sortDirection ?? 'none';
  let icon = <SortIcon />;
  if (direction === 'ascending') icon = <ArrowUpIcon />;
  if (direction === 'descending') icon = <ArrowDownIcon />;
  return (
    <th
      {...props}
      scope={scope ?? (section === 'head' ? 'col' : 'row')}
      aria-sort={sortable ? direction : undefined}
      className={cx(styles.cell, styles.header, className)}
      data-align={align ?? (numeric ? 'end' : 'start')}
      data-numeric={numeric ? '' : undefined}
    >
      {sortable ? (
        <button
          type="button"
          className={styles.sort}
          data-sorted={direction === 'none' ? undefined : ''}
          onClick={onSort}
        >
          {children}
          <span className={styles.sortIcon} aria-hidden="true">
            {icon}
          </span>
        </button>
      ) : (
        children
      )}
    </th>
  );
}

export interface TableCellProps extends Omit<TdHTMLAttributes<HTMLTableCellElement>, 'align'> {
  align?: CellAlign;
  numeric?: boolean;
  /** Clip long text with an ellipsis instead of wrapping. */
  truncate?: boolean;
  ref?: Ref<HTMLTableCellElement>;
}

export function TableCell({
  align,
  numeric = false,
  truncate = false,
  className,
  ...props
}: TableCellProps) {
  return (
    <td
      {...props}
      className={cx(styles.cell, className)}
      data-align={align ?? (numeric ? 'end' : 'start')}
      data-numeric={numeric ? '' : undefined}
      data-truncate={truncate ? '' : undefined}
    />
  );
}
