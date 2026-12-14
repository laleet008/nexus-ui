import {
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type FocusEvent,
  type HTMLAttributes,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
  type Ref,
} from 'react';
import { useControllableState } from '../../hooks';
import { ArrowDownIcon, ArrowUpIcon, SortIcon } from '../../icons';
import { cx } from '../../utils/cx';
import { Checkbox } from '../Checkbox';
import { SearchInput } from '../SearchInput';
import { Select } from '../Select';
import { Skeleton } from '../Skeleton';
import { VisuallyHidden } from '../VisuallyHidden';
import { sortRows, type SortAccessor, type SortState } from '../Table/useTableSort';
import styles from './DataGrid.module.css';
import {
  clampWidth,
  DEFAULT_COLUMN_WIDTH,
  filterRows,
  formatGridValue,
  getRowRange,
  type DataGridColumn,
} from './dataGridUtils';

export type DataGridSelectionMode = 'none' | 'single' | 'multiple';

export interface DataGridLabels {
  search: string;
  filterBy: (header: string) => string;
  filterAll: string;
  rowCount: (shown: number, total: number) => string;
  selectedCount: (count: number) => string;
  selectAll: string;
  selectRow: (name: string) => string;
  empty: ReactNode;
  loading: string;
  headerHint: string;
}

const DEFAULT_LABELS: DataGridLabels = {
  search: 'Search rows',
  filterBy: (header) => `Filter by ${header}`,
  filterAll: 'All',
  rowCount: (shown, total) =>
    shown === total ? `${String(total)} rows` : `Showing ${String(shown)} of ${String(total)} rows`,
  selectedCount: (count) => `${String(count)} selected`,
  selectAll: 'Select all rows',
  selectRow: (name) => `Select ${name}`,
  empty: 'No rows to show.',
  loading: 'Loading rows',
  headerHint: 'Enter to sort. Alt with arrow keys to resize.',
};

const ALL = '\u0000all';
const SELECTION_WIDTH = 48;
const RESIZE_STEP = 16;

interface Position {
  row: number;
  col: number;
}

export interface DataGridProps<T> extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  columns: readonly DataGridColumn<T>[];
  rows: readonly T[];
  getRowId: (row: T) => string;
  /** Height of the scrolling grid in pixels. Rows outside it are not rendered. */
  height?: number;
  /** Fixed height of every row in pixels (needed for virtualisation). */
  rowHeight?: number;
  /** Rows rendered beyond each edge of the viewport. */
  overscan?: number;
  sort?: SortState<string> | null;
  defaultSort?: SortState<string> | null;
  onSortChange?: (sort: SortState<string> | null) => void;
  query?: string;
  defaultQuery?: string;
  onQueryChange?: (query: string) => void;
  columnFilters?: Record<string, string | null>;
  defaultColumnFilters?: Record<string, string | null>;
  onColumnFiltersChange?: (filters: Record<string, string | null>) => void;
  selectionMode?: DataGridSelectionMode;
  selectedIds?: readonly string[];
  defaultSelectedIds?: readonly string[];
  onSelectionChange?: (ids: readonly string[]) => void;
  columnWidths?: Record<string, number>;
  defaultColumnWidths?: Record<string, number>;
  onColumnWidthsChange?: (widths: Record<string, number>) => void;
  /** Called with Enter on a row, e.g. to open its details. */
  onRowActivate?: (row: T) => void;
  /** Show the search box and column filters above the grid. */
  toolbar?: boolean;
  /** Extra controls at the end of the toolbar, e.g. bulk actions. */
  toolbarActions?: ReactNode;
  loading?: boolean;
  emptyState?: ReactNode;
  labels?: Partial<DataGridLabels>;
  ref?: Ref<HTMLDivElement>;
}

/**
 * A spreadsheet-like grid for large data sets: one tab stop with arrow-key
 * navigation between cells (WAI-ARIA grid pattern), sorting, searching,
 * filtering, row selection, resizable columns and virtualised rows.
 */
export function DataGrid<T>({
  columns,
  rows,
  getRowId,
  height = 400,
  rowHeight = 40,
  overscan = 6,
  sort: sortProp,
  defaultSort = null,
  onSortChange,
  query: queryProp,
  defaultQuery = '',
  onQueryChange,
  columnFilters: filtersProp,
  defaultColumnFilters = {},
  onColumnFiltersChange,
  selectionMode = 'none',
  selectedIds: selectedProp,
  defaultSelectedIds = [],
  onSelectionChange,
  columnWidths: widthsProp,
  defaultColumnWidths = {},
  onColumnWidthsChange,
  onRowActivate,
  toolbar = true,
  toolbarActions,
  loading = false,
  emptyState,
  labels: labelsProp,
  className,
  style,
  ref,
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledBy,
  ...props
}: DataGridProps<T>) {
  const labels = { ...DEFAULT_LABELS, ...labelsProp };
  const id = useId();
  const hintId = `${id}-hint`;
  const gridRef = useRef<HTMLDivElement>(null);
  const pendingFocus = useRef(false);

  const [sort, setSort] = useControllableState<SortState<string> | null>({
    value: sortProp,
    defaultValue: defaultSort,
    onChange: onSortChange,
  });
  const [query, setQuery] = useControllableState({
    value: queryProp,
    defaultValue: defaultQuery,
    onChange: onQueryChange,
  });
  const [filters, setFilters] = useControllableState({
    value: filtersProp,
    defaultValue: defaultColumnFilters,
    onChange: onColumnFiltersChange,
  });
  const [selected, setSelected] = useControllableState<readonly string[]>({
    value: selectedProp,
    defaultValue: defaultSelectedIds,
    onChange: onSelectionChange,
  });
  const [widths, setWidths] = useControllableState({
    value: widthsProp,
    defaultValue: defaultColumnWidths,
    onChange: onColumnWidthsChange,
  });
  const [scrollTop, setScrollTop] = useState(0);
  const [active, setActive] = useState<Position>({ row: 0, col: 0 });

  const accessors = useMemo(
    () =>
      Object.fromEntries(columns.map((column) => [column.key, column.value])) as Record<
        string,
        SortAccessor<T>
      >,
    [columns],
  );
  const processed = useMemo(
    () => sortRows(filterRows(rows, columns, query, filters), sort, accessors),
    [rows, columns, query, filters, sort, accessors],
  );

  const multiple = selectionMode === 'multiple';
  const offset = multiple ? 1 : 0;
  const colCount = columns.length + offset;
  const lastRow = loading ? 0 : processed.length;
  const position = {
    row: Math.min(active.row, lastRow),
    col: Math.min(active.col, colCount - 1),
  };
  const selectedSet = new Set(selected);
  const allSelected =
    processed.length > 0 && processed.every((row) => selectedSet.has(getRowId(row)));
  const someSelected = !allSelected && processed.some((row) => selectedSet.has(getRowId(row)));
  const nameColumn = columns.find((column) => column.rowHeader) ?? columns[0];

  const widthOf = (column: DataGridColumn<T>) =>
    clampWidth(column, widths[column.key] ?? column.width ?? DEFAULT_COLUMN_WIDTH);
  const template = [
    ...(multiple ? [`${String(SELECTION_WIDTH)}px`] : []),
    ...columns.map((column) => `${String(widthOf(column))}px`),
  ].join(' ');
  const totalWidth =
    (multiple ? SELECTION_WIDTH : 0) + columns.reduce((sum, column) => sum + widthOf(column), 0);

  const bodyHeight = Math.max(rowHeight, height - rowHeight);
  const range = getRowRange(scrollTop, bodyHeight, rowHeight, processed.length, overscan);
  const rendered: number[] = [];
  for (let index = range.start; index <= range.end; index += 1) rendered.push(index);
  const activeIndex = position.row - 1;
  if (activeIndex >= 0 && (activeIndex < range.start || activeIndex > range.end)) {
    rendered.push(activeIndex);
  }

  useLayoutEffect(() => {
    if (!pendingFocus.current) return;
    pendingFocus.current = false;
    gridRef.current
      ?.querySelector<HTMLElement>(`[data-cell="${String(position.row)}:${String(position.col)}"]`)
      ?.focus({ preventScroll: true });
  });

  const toggleRow = (rowId: string) => {
    if (selectionMode === 'none') return;
    if (selectionMode === 'single') {
      setSelected([rowId]);
      return;
    }
    setSelected(
      selectedSet.has(rowId) ? selected.filter((item) => item !== rowId) : [...selected, rowId],
    );
  };

  const toggleAll = () => {
    const ids = processed.map(getRowId);
    if (allSelected) setSelected(selected.filter((item) => !ids.includes(item)));
    else setSelected([...selected, ...ids.filter((item) => !selectedSet.has(item))]);
  };

  const toggleSort = (column: DataGridColumn<T>) => {
    if (column.sortable === false) return;
    if (sort?.key !== column.key) setSort({ key: column.key, direction: 'ascending' });
    else
      setSort({
        key: column.key,
        direction: sort.direction === 'ascending' ? 'descending' : 'ascending',
      });
  };

  const resize = (column: DataGridColumn<T>, width: number) => {
    setWidths({ ...widths, [column.key]: clampWidth(column, width) });
  };

  const moveTo = (row: number, col: number) => {
    const next = {
      row: Math.max(0, Math.min(lastRow, row)),
      col: Math.max(0, Math.min(colCount - 1, col)),
    };
    const grid = gridRef.current;
    if (grid && next.row > 0) {
      const top = (next.row - 1) * rowHeight;
      let nextScroll = grid.scrollTop;
      if (top < nextScroll) nextScroll = top;
      else if (top + rowHeight > nextScroll + bodyHeight) nextScroll = top + rowHeight - bodyHeight;
      if (nextScroll !== grid.scrollTop) {
        grid.scrollTop = nextScroll;
        setScrollTop(nextScroll);
      }
    }
    pendingFocus.current = true;
    setActive(next);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (!(event.target instanceof HTMLElement) || !event.target.hasAttribute('data-cell')) return;
    const rtl = getComputedStyle(event.currentTarget).direction === 'rtl';
    const forward = rtl ? 'ArrowLeft' : 'ArrowRight';
    const back = rtl ? 'ArrowRight' : 'ArrowLeft';
    const ctrl = event.ctrlKey || event.metaKey;
    const page = Math.max(1, Math.floor(bodyHeight / rowHeight) - 1);
    const { row, col } = position;
    const column = columns[col - offset];

    if (event.altKey && row === 0 && column && (event.key === forward || event.key === back)) {
      if (column.resizable !== false) {
        event.preventDefault();
        resize(column, widthOf(column) + (event.key === forward ? RESIZE_STEP : -RESIZE_STEP));
      }
      return;
    }

    switch (event.key) {
      case forward:
        moveTo(row, col + 1);
        break;
      case back:
        moveTo(row, col - 1);
        break;
      case 'ArrowDown':
        moveTo(row + 1, col);
        break;
      case 'ArrowUp':
        moveTo(row - 1, col);
        break;
      case 'Home':
        moveTo(ctrl ? 0 : row, 0);
        break;
      case 'End':
        moveTo(ctrl ? lastRow : row, colCount - 1);
        break;
      case 'PageDown':
        moveTo(row + page, col);
        break;
      case 'PageUp':
        moveTo(row - page, col);
        break;
      case 'Enter':
      case ' ': {
        if (row === 0) {
          if (column) toggleSort(column);
          else toggleAll();
        } else {
          const item = processed[row - 1];
          if (!item) return;
          if (event.key === 'Enter' && onRowActivate) onRowActivate(item);
          else toggleRow(getRowId(item));
        }
        break;
      }
      case 'a':
        if (!ctrl || !multiple) return;
        toggleAll();
        break;
      default:
        return;
    }
    event.preventDefault();
  };

  const handleFocus = (event: FocusEvent<HTMLDivElement>) => {
    const cell = event.target.closest<HTMLElement>('[data-cell]');
    if (!cell) return;
    // A click on a checkbox focuses the input; keep focus on the cell so grid keys work.
    if (cell !== event.target) cell.focus();
    const [row = 0, col = 0] = (cell.dataset.cell ?? '').split(':').map(Number);
    if (row !== position.row || col !== position.col) setActive({ row, col });
  };

  const handleClick = (event: MouseEvent<HTMLDivElement>) => {
    if (selectionMode !== 'single' || !(event.target instanceof Element)) return;
    const cell = event.target.closest<HTMLElement>('[data-cell]');
    const row = Number(cell?.dataset.cell?.split(':')[0]);
    const item = row > 0 ? processed[row - 1] : undefined;
    if (item) toggleRow(getRowId(item));
  };

  const startResize = (column: DataGridColumn<T>, event: ReactPointerEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    const startX = event.clientX;
    const startWidth = widthOf(column);
    const rtl = getComputedStyle(event.currentTarget).direction === 'rtl';
    const latest = { widths };
    const onMove = (move: PointerEvent) => {
      const delta = (move.clientX - startX) * (rtl ? -1 : 1);
      latest.widths = { ...latest.widths, [column.key]: clampWidth(column, startWidth + delta) };
      setWidths(latest.widths);
    };
    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  // Roving tab index: only the active cell is in the tab order.
  const tabIndexFor = (row: number, col: number) =>
    row === position.row && col === position.col ? 0 : -1;

  const cellProps = (row: number, col: number) => ({
    'data-cell': `${String(row)}:${String(col)}`,
    'aria-colindex': col + 1,
    className: styles.cell,
  });

  const filterColumns = columns.filter((column) => column.filterOptions);
  const showToolbar =
    toolbar &&
    (columns.some((c) => c.searchable !== false) ||
      filterColumns.length > 0 ||
      toolbarActions !== undefined);

  return (
    <div {...props} ref={ref} className={cx(styles.root, className)} style={style}>
      {showToolbar && (
        <div className={styles.toolbar}>
          <SearchInput
            size="sm"
            aria-label={labels.search}
            placeholder={labels.search}
            value={query}
            onValueChange={setQuery}
            className={styles.search}
          />
          {filterColumns.map((column) => (
            <Select
              key={column.key}
              size="sm"
              aria-label={labels.filterBy(column.header)}
              placeholder={`${column.header}: ${labels.filterAll}`}
              options={[{ value: ALL, label: labels.filterAll }, ...(column.filterOptions ?? [])]}
              value={filters[column.key] ?? null}
              renderValue={(option) => `${column.header}: ${option.label}`}
              onValueChange={(value) => {
                setFilters({ ...filters, [column.key]: value === ALL ? null : value });
              }}
            />
          ))}
          <span className={styles.status} role="status">
            {labels.rowCount(processed.length, rows.length)}
            {multiple && selected.length > 0 && ` · ${labels.selectedCount(selected.length)}`}
          </span>
          {toolbarActions && <div className={styles.actions}>{toolbarActions}</div>}
        </div>
      )}
      <VisuallyHidden id={hintId}>{labels.headerHint}</VisuallyHidden>
      {/* Focus lives on one cell at a time (roving tab index), so the grid itself is not
          focusable; it handles keys, focus and clicks delegated from its cells. */}
      {/* eslint-disable-next-line jsx-a11y/interactive-supports-focus */}
      <div
        role="grid"
        aria-rowcount={processed.length + 1}
        aria-colcount={colCount}
        aria-multiselectable={multiple || undefined}
        aria-busy={loading || undefined}
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledBy}
        ref={gridRef}
        className={styles.grid}
        style={
          {
            blockSize: `${String(height)}px`,
            '--nx-grid-template': template,
            '--nx-grid-width': `${String(totalWidth)}px`,
            '--nx-grid-row-height': `${String(rowHeight)}px`,
          } as CSSProperties
        }
        onScroll={(event) => {
          setScrollTop(event.currentTarget.scrollTop);
        }}
        onKeyDown={handleKeyDown}
        onFocus={handleFocus}
        onClick={handleClick}
      >
        <div role="rowgroup" className={styles.head}>
          <div role="row" aria-rowindex={1} className={styles.row}>
            {multiple && (
              <div
                role="columnheader"
                {...cellProps(0, 0)}
                tabIndex={tabIndexFor(0, 0)}
                data-selection=""
              >
                <Checkbox
                  size="sm"
                  tabIndex={-1}
                  aria-label={labels.selectAll}
                  checked={allSelected}
                  indeterminate={someSelected}
                  disabled={processed.length === 0}
                  onCheckedChange={toggleAll}
                />
              </div>
            )}
            {columns.map((column, index) => {
              const col = index + offset;
              const sortable = column.sortable !== false;
              const direction = sort?.key === column.key ? sort.direction : 'none';
              let icon = <SortIcon />;
              if (direction === 'ascending') icon = <ArrowUpIcon />;
              if (direction === 'descending') icon = <ArrowDownIcon />;
              return (
                // Sorting by click mirrors Enter/Space, which the grid handles.
                // eslint-disable-next-line jsx-a11y/click-events-have-key-events
                <div
                  key={column.key}
                  role="columnheader"
                  {...cellProps(0, col)}
                  tabIndex={tabIndexFor(0, col)}
                  aria-sort={sortable ? direction : undefined}
                  aria-describedby={sortable || column.resizable !== false ? hintId : undefined}
                  data-align={column.align ?? (column.numeric ? 'end' : 'start')}
                  data-sortable={sortable ? '' : undefined}
                  data-sorted={direction === 'none' ? undefined : ''}
                  onClick={() => {
                    toggleSort(column);
                  }}
                >
                  <span className={styles.headerText}>{column.header}</span>
                  {sortable && (
                    <span className={styles.sortIcon} aria-hidden="true">
                      {icon}
                    </span>
                  )}
                  {column.resizable !== false && (
                    <div
                      className={styles.resizer}
                      aria-hidden="true"
                      onPointerDown={(event) => {
                        startResize(column, event);
                      }}
                      onClick={(event) => {
                        event.stopPropagation();
                      }}
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>
        <div
          role="rowgroup"
          className={styles.body}
          style={{
            blockSize: `${String(Math.max(processed.length, loading ? 0 : 1) * rowHeight)}px`,
          }}
        >
          {loading &&
            Array.from({ length: Math.min(5, Math.ceil(bodyHeight / rowHeight)) }, (_, index) => (
              <div
                key={index}
                role="row"
                className={styles.row}
                style={{ transform: `translateY(${String(index * rowHeight)}px)` }}
              >
                {Array.from({ length: colCount }, (__, col) => (
                  <div key={col} role="gridcell" className={styles.cell}>
                    {index === 0 && col === 0 && <VisuallyHidden>{labels.loading}</VisuallyHidden>}
                    <Skeleton width="70%" />
                  </div>
                ))}
              </div>
            ))}
          {!loading && processed.length === 0 && (
            <div role="row" aria-rowindex={2} className={cx(styles.row, styles.emptyRow)}>
              <div role="gridcell" aria-colspan={colCount} className={styles.empty}>
                {emptyState ?? labels.empty}
              </div>
            </div>
          )}
          {!loading &&
            rendered.map((index) => {
              const item = processed[index];
              if (item === undefined) return null;
              const rowId = getRowId(item);
              const isSelected = selectedSet.has(rowId);
              const row = index + 1;
              return (
                <div
                  key={rowId}
                  role="row"
                  aria-rowindex={row + 1}
                  aria-selected={selectionMode === 'none' ? undefined : isSelected}
                  className={styles.row}
                  data-selected={isSelected ? '' : undefined}
                  style={{ transform: `translateY(${String(index * rowHeight)}px)` }}
                >
                  {multiple && (
                    <div
                      role="gridcell"
                      {...cellProps(row, 0)}
                      tabIndex={tabIndexFor(row, 0)}
                      data-selection=""
                    >
                      <Checkbox
                        size="sm"
                        tabIndex={-1}
                        aria-label={labels.selectRow(
                          nameColumn ? formatGridValue(nameColumn.value(item)) : rowId,
                        )}
                        checked={isSelected}
                        onCheckedChange={() => {
                          toggleRow(rowId);
                        }}
                      />
                    </div>
                  )}
                  {columns.map((column, columnIndex) => (
                    <div
                      key={column.key}
                      role={column.rowHeader ? 'rowheader' : 'gridcell'}
                      {...cellProps(row, columnIndex + offset)}
                      tabIndex={tabIndexFor(row, columnIndex + offset)}
                      data-align={column.align ?? (column.numeric ? 'end' : 'start')}
                      data-numeric={column.numeric ? '' : undefined}
                    >
                      <span className={styles.cellContent}>
                        {column.render ? column.render(item) : formatGridValue(column.value(item))}
                      </span>
                    </div>
                  ))}
                </div>
              );
            })}
        </div>
      </div>
    </div>
  );
}
