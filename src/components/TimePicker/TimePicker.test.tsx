import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { expectNoA11yViolations } from '../../test/axe';
import { FormField } from '../FormField';
import { TimePicker } from './TimePicker';
import { formatTime, generateTimes, minutesToTime, parseTime, timeToMinutes } from './timeUtils';

describe('timeUtils', () => {
  it('converts between "HH:mm" and minutes', () => {
    expect(timeToMinutes('09:30')).toBe(570);
    expect(timeToMinutes('7:05')).toBe(425);
    expect(timeToMinutes('24:00')).toBeNull();
    expect(timeToMinutes('noon')).toBeNull();
    expect(timeToMinutes(null)).toBeNull();
    expect(minutesToTime(570)).toBe('09:30');
    expect(minutesToTime(-30)).toBe('23:30');
  });

  it('parses loosely typed times', () => {
    expect(parseTime('9')).toBe(540);
    expect(parseTime('930')).toBe(570);
    expect(parseTime('9.30')).toBe(570);
    expect(parseTime('21:30')).toBe(1290);
    expect(parseTime('9pm')).toBe(1260);
    expect(parseTime('9:30 p.m.')).toBe(1290);
    expect(parseTime('12am')).toBe(0);
    expect(parseTime('12 PM')).toBe(720);
    expect(parseTime('13pm')).toBeNull();
    expect(parseTime('25')).toBeNull();
    expect(parseTime('9:75')).toBeNull();
    expect(parseTime('soon')).toBeNull();
  });

  it('generates and formats times', () => {
    expect(generateTimes(60, 8 * 60 + 15, 11 * 60)).toEqual([540, 600, 660]);
    expect(generateTimes(0, 0, 2)).toEqual([0, 1, 2]);
    expect(formatTime(870, 'en-US')).toBe('2:30 PM');
    expect(formatTime(870, 'en-GB')).toBe('14:30');
    expect(formatTime(870, 'en-GB', true)).toMatch(/2:30\spm/i);
  });
});

function renderPicker(props: Partial<Parameters<typeof TimePicker>[0]> = {}) {
  return render(
    <FormField label="Start time">
      <TimePicker locale="en-GB" {...props} />
    </FormField>,
  );
}

const input = () => screen.getByRole('combobox', { name: 'Start time' });

describe('TimePicker', () => {
  it('suggests times at the step within min and max', async () => {
    const user = userEvent.setup();
    renderPicker({ step: 60, min: '08:00', max: '11:00' });
    input().focus();
    await user.keyboard('{ArrowDown}');
    expect(screen.getAllByRole('option').map((option) => option.textContent)).toEqual([
      '08:00',
      '09:00',
      '10:00',
      '11:00',
    ]);
    await user.keyboard('{ArrowDown}{Enter}');
    expect(input()).toHaveValue('09:00');
  });

  it('filters by typed digits and selects the match', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    renderPicker({ onValueChange });
    await user.type(input(), '1430');
    expect(screen.getAllByRole('option').map((option) => option.textContent)).toEqual(['14:30']);
    await user.keyboard('{Enter}');
    expect(onValueChange).toHaveBeenLastCalledWith('14:30');
  });

  it('accepts off-step times typed in 12-hour form and normalises them', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    renderPicker({ onValueChange, hourCycle: 24, name: 'start' });
    await user.type(input(), '9:37 pm');
    await user.tab();
    expect(onValueChange).toHaveBeenLastCalledWith('21:37');
    expect(input()).toHaveValue('21:37');
    expect(document.querySelector('input[name="start"]')).toHaveValue('21:37');
  });

  it('reports times that cannot be read or are out of range', async () => {
    const user = userEvent.setup();
    renderPicker({ min: '09:00', max: '17:00' });
    await user.type(input(), 'later');
    await user.tab();
    const alert = screen.getByRole('alert');
    expect(alert).toHaveTextContent('Enter a time such as 09:30 between 09:00 and 17:00.');
    expect(input()).toHaveAttribute('aria-invalid', 'true');
    expect(input()).toHaveAccessibleDescription(alert.textContent);
    await user.clear(input());
    await user.type(input(), '18:00');
    await user.tab();
    expect(screen.getByRole('alert')).toBeInTheDocument();
    await user.clear(input());
    await user.type(input(), '10:00');
    await user.tab();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('clears the value with Escape and uses a custom message', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    renderPicker({ defaultValue: '08:30', onValueChange, invalidTimeMessage: 'Use 24-hour time.' });
    expect(input()).toHaveValue('08:30');
    input().focus();
    await user.keyboard('{Escape}');
    expect(onValueChange).toHaveBeenLastCalledWith(null);
    await user.type(input(), 'x');
    await user.tab();
    expect(screen.getByRole('alert')).toHaveTextContent('Use 24-hour time.');
  });

  it('uses the locale clock', async () => {
    const user = userEvent.setup();
    render(<TimePicker aria-label="Time" locale="en-US" step={720} />);
    expect(screen.getByRole('combobox')).toHaveAttribute('placeholder', 'h:mm am');
    screen.getByRole('combobox').focus();
    await user.keyboard('{ArrowDown}');
    expect(screen.getAllByRole('option').map((option) => option.textContent)).toEqual([
      '12:00 AM',
      '12:00 PM',
    ]);
  });

  it('has no axe violations', async () => {
    const user = userEvent.setup();
    const { baseElement } = renderPicker();
    await user.type(input(), '9');
    await expectNoA11yViolations(baseElement);
  });
});
