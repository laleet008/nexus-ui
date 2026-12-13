import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { expectNoA11yViolations } from '../../test/axe';
import { Calendar, RangeCalendar } from './Calendar';
import {
  formatDate,
  getDatePattern,
  getMonthGrid,
  getPatternPlaceholder,
  getWeekdays,
  getWeekStart,
  isDateUnavailable,
  orderRange,
  parseDate,
} from './dateUtils';

function cell(label: string) {
  return screen.getByRole('gridcell', { name: label });
}

function focusedDay() {
  return (document.activeElement as HTMLElement).getAttribute('data-day');
}

describe('dateUtils', () => {
  it('derives the week start and weekday names from the locale', () => {
    expect(getWeekStart('en-US')).toBe(0);
    expect(getWeekStart('en-GB')).toBe(1);
    expect(getWeekStart('not a locale')).toBe(1);
    expect(getWeekdays('en-US', 0)[0]).toEqual({ short: 'Sun', long: 'Sunday' });
    expect(getWeekdays('en-GB', 1)[6]?.long).toBe('Sunday');
  });

  it('builds a six-week grid starting on the week start', () => {
    const grid = getMonthGrid(new Date(2026, 1, 1), 1);
    expect(grid).toHaveLength(6);
    expect(grid[0]?.[0]).toEqual(new Date(2026, 0, 26));
    expect(grid[5]?.[6]).toEqual(new Date(2026, 2, 8));
  });

  it('builds numeric patterns from the locale and parses typed dates', () => {
    expect(getDatePattern('en-US')).toBe('MM/dd/yyyy');
    expect(getDatePattern('en-GB')).toBe('dd/MM/yyyy');
    expect(getDatePattern('de-DE')).toBe('dd.MM.yyyy');
    expect(getPatternPlaceholder('dd/MM/yyyy')).toBe('dd/mm/yyyy');
    expect(parseDate('03/04/2026', 'dd/MM/yyyy')).toEqual(new Date(2026, 3, 3));
    expect(parseDate('3/4/2026', 'dd/MM/yyyy')).toEqual(new Date(2026, 3, 3));
    expect(parseDate('2026-04-03', 'dd/MM/yyyy')).toEqual(new Date(2026, 3, 3));
    expect(parseDate('31/02/2026', 'dd/MM/yyyy')).toBeNull();
    expect(parseDate('3/4/26', 'dd/MM/yyyy')).toBeNull();
    expect(parseDate('  ', 'dd/MM/yyyy')).toBeNull();
    expect(formatDate(new Date(2026, 3, 3), 'MM/dd/yyyy')).toBe('04/03/2026');
  });

  it('checks constraints and orders ranges', () => {
    const constraints = {
      min: new Date(2026, 0, 10, 15),
      max: new Date(2026, 0, 20, 8),
      isDateDisabled: (date: Date) => date.getDay() === 0,
    };
    expect(isDateUnavailable(new Date(2026, 0, 9), constraints)).toBe(true);
    expect(isDateUnavailable(new Date(2026, 0, 10), constraints)).toBe(false);
    expect(isDateUnavailable(new Date(2026, 0, 20), constraints)).toBe(false);
    expect(isDateUnavailable(new Date(2026, 0, 21), constraints)).toBe(true);
    expect(isDateUnavailable(new Date(2026, 0, 11), constraints)).toBe(true);
    const later = new Date(2026, 5, 2);
    const earlier = new Date(2026, 5, 1);
    expect(orderRange(later, earlier)).toEqual({ start: earlier, end: later });
  });
});

describe('Calendar', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date(2026, 11, 14, 10));
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('renders a labelled grid for the current month with today marked', () => {
    render(<Calendar aria-label="Due date" locale="en-GB" />);
    const grid = screen.getByRole('grid', { name: 'December 2026' });
    expect(within(grid).getAllByRole('columnheader')[0]).toHaveTextContent('Mon');
    expect(within(grid).getAllByRole('columnheader')[0]).toHaveAttribute('abbr', 'Monday');
    const today = cell('Monday, 14 December 2026');
    expect(today).toHaveAttribute('aria-current', 'date');
    expect(today).toHaveAttribute('tabindex', '0');
    expect(screen.getByRole('group', { name: 'Due date' })).toBeInTheDocument();
  });

  it('moves focus with the APG keyboard model', async () => {
    const user = userEvent.setup();
    render(<Calendar locale="en-GB" defaultValue={new Date(2026, 11, 14)} />);
    cell('Monday, 14 December 2026').focus();
    await user.keyboard('{ArrowRight}');
    expect(focusedDay()).toBe('2026-12-15');
    await user.keyboard('{ArrowDown}');
    expect(focusedDay()).toBe('2026-12-22');
    await user.keyboard('{ArrowLeft}{ArrowUp}');
    expect(focusedDay()).toBe('2026-12-14');
    await user.keyboard('{End}');
    expect(focusedDay()).toBe('2026-12-20');
    await user.keyboard('{Home}');
    expect(focusedDay()).toBe('2026-12-14');
    await user.keyboard('{PageDown}');
    expect(focusedDay()).toBe('2027-01-14');
    expect(screen.getByRole('grid', { name: 'January 2027' })).toBeInTheDocument();
    await user.keyboard('{Shift>}{PageUp}{/Shift}');
    expect(focusedDay()).toBe('2026-01-14');
    await user.keyboard('{PageUp}');
    expect(screen.getByRole('grid', { name: 'December 2025' })).toBeInTheDocument();
    await user.keyboard('{Shift>}{PageDown}{/Shift}');
    expect(focusedDay()).toBe('2026-12-14');
  });

  it('mirrors left and right arrows in RTL', async () => {
    const user = userEvent.setup();
    render(
      <div dir="rtl">
        <Calendar locale="en-GB" />
      </div>,
    );
    cell('Monday, 14 December 2026').focus();
    await user.keyboard('{ArrowLeft}');
    expect(focusedDay()).toBe('2026-12-15');
    await user.keyboard('{ArrowRight}{ArrowRight}');
    expect(focusedDay()).toBe('2026-12-13');
  });

  it('selects with Enter, Space and clicks, but not unavailable dates', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <Calendar
        locale="en-GB"
        onValueChange={onValueChange}
        isDateDisabled={(date) => date.getDate() === 16}
      />,
    );
    cell('Monday, 14 December 2026').focus();
    await user.keyboard('{Enter}');
    expect(onValueChange).toHaveBeenLastCalledWith(new Date(2026, 11, 14));
    expect(cell('Monday, 14 December 2026')).toHaveAttribute('aria-selected', 'true');
    await user.keyboard('{ArrowRight} ');
    expect(onValueChange).toHaveBeenLastCalledWith(new Date(2026, 11, 15));
    await user.keyboard('{ArrowRight}{Enter}');
    expect(onValueChange).toHaveBeenCalledTimes(2);
    const unavailable = cell('Wednesday, 16 December 2026');
    expect(unavailable).toHaveAttribute('aria-disabled', 'true');
    await user.click(unavailable);
    expect(onValueChange).toHaveBeenCalledTimes(2);
    await user.click(cell('Friday, 1 January 2027'));
    expect(onValueChange).toHaveBeenLastCalledWith(new Date(2027, 0, 1));
    expect(screen.getByRole('grid', { name: 'January 2027' })).toBeInTheDocument();
  });

  it('navigates months with buttons and respects min and max', async () => {
    const user = userEvent.setup();
    const onMonthChange = vi.fn();
    render(
      <Calendar
        locale="en-GB"
        min={new Date(2026, 10, 20)}
        max={new Date(2027, 0, 10)}
        onMonthChange={onMonthChange}
      />,
    );
    await user.click(screen.getByRole('button', { name: 'Previous month' }));
    expect(onMonthChange).toHaveBeenLastCalledWith(new Date(2026, 10, 1));
    expect(screen.getByRole('button', { name: 'Previous month' })).toBeDisabled();
    expect(cell('Thursday, 19 November 2026')).toHaveAttribute('aria-disabled', 'true');
    await user.click(screen.getByRole('button', { name: 'Next month' }));
    await user.click(screen.getByRole('button', { name: 'Next month' }));
    expect(screen.getByRole('button', { name: 'Next month' })).toBeDisabled();
    cell('Sunday, 10 January 2027').focus();
    await user.keyboard('{ArrowDown}');
    expect(focusedDay()).toBe('2027-01-10');
  });

  it('shows two months without repeating adjacent days and moves across them', async () => {
    const user = userEvent.setup();
    render(<Calendar locale="en-GB" numberOfMonths={2} weekStartsOn={0} />);
    const grids = screen.getAllByRole('grid');
    expect(
      grids.map(
        (grid) =>
          grid.getAttribute('aria-labelledby') &&
          document.getElementById(grid.getAttribute('aria-labelledby')!)?.textContent,
      ),
    ).toEqual(['December 2026', 'January 2027']);
    expect(within(grids[0]!).getAllByRole('columnheader')[0]).toHaveTextContent('Sun');
    expect(
      within(grids[0]!).queryByRole('gridcell', { name: 'Friday, 1 January 2027' }),
    ).toBeNull();
    expect(screen.getAllByRole('button', { name: /month/ })).toHaveLength(2);
    cell('Thursday, 31 December 2026').focus();
    await user.keyboard('{ArrowRight}');
    expect(focusedDay()).toBe('2027-01-01');
    expect(screen.getAllByRole('grid')).toHaveLength(2);
    await user.keyboard('{PageDown}');
    expect(screen.getByRole('grid', { name: 'February 2027' })).toBeInTheDocument();
  });

  it('focuses the selected date on mount with initialFocus', () => {
    render(<Calendar locale="en-GB" initialFocus defaultValue={new Date(2026, 6, 4)} />);
    expect(focusedDay()).toBe('2026-07-04');
  });

  it('renders a footer', () => {
    render(<Calendar footer={<button type="button">Today</button>} />);
    expect(screen.getByRole('button', { name: 'Today' })).toBeInTheDocument();
  });

  it('has no axe violations', async () => {
    const { container } = render(
      <Calendar aria-label="Date" locale="en-GB" defaultValue={new Date(2026, 11, 3)} />,
    );
    await expectNoA11yViolations(container);
  });
});

describe('RangeCalendar', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date(2026, 11, 14, 10));
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('selects a start then an end, previewing the range on hover', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<RangeCalendar locale="en-GB" onValueChange={onValueChange} />);
    await user.click(cell('Thursday, 10 December 2026'));
    expect(onValueChange).toHaveBeenLastCalledWith({ start: new Date(2026, 11, 10), end: null });
    expect(cell('Thursday, 10 December 2026')).toHaveAttribute('data-range-start');
    fireEvent.mouseEnter(cell('Sunday, 13 December 2026'));
    expect(cell('Saturday, 12 December 2026')).toHaveAttribute('data-in-range');
    expect(cell('Saturday, 12 December 2026')).toHaveAttribute('aria-selected', 'false');
    await user.click(cell('Sunday, 6 December 2026'));
    expect(onValueChange).toHaveBeenLastCalledWith({
      start: new Date(2026, 11, 6),
      end: new Date(2026, 11, 10),
    });
    expect(cell('Tuesday, 8 December 2026')).toHaveAttribute('aria-selected', 'true');
    expect(cell('Sunday, 6 December 2026')).toHaveAttribute('data-range-start');
    expect(cell('Thursday, 10 December 2026')).toHaveAttribute('data-range-end');
    fireEvent.mouseLeave(screen.getByRole('grid'));
    await user.click(cell('Friday, 18 December 2026'));
    expect(onValueChange).toHaveBeenLastCalledWith({ start: new Date(2026, 11, 18), end: null });
  });

  it('supports keyboard range selection', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<RangeCalendar locale="en-GB" onValueChange={onValueChange} />);
    cell('Monday, 14 December 2026').focus();
    await user.keyboard('{Enter}{ArrowDown}{Enter}');
    expect(onValueChange).toHaveBeenLastCalledWith({
      start: new Date(2026, 11, 14),
      end: new Date(2026, 11, 21),
    });
  });
});
