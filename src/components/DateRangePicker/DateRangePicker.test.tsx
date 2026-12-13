import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { addDays } from 'date-fns';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { expectNoA11yViolations } from '../../test/axe';
import { FormField } from '../FormField';
import { DateRangePicker } from './DateRangePicker';

function renderPicker(props: Partial<Parameters<typeof DateRangePicker>[0]> = {}) {
  return render(
    <FormField label="Stay">
      <DateRangePicker locale="en-GB" {...props} />
    </FormField>,
  );
}

const start = () => screen.getByRole('textbox', { name: 'Start date' });
const end = () => screen.getByRole('textbox', { name: 'End date' });

describe('DateRangePicker', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date(2026, 11, 14, 9));
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('groups two labelled fields under the field label', () => {
    renderPicker();
    expect(screen.getByRole('group', { name: 'Stay' })).toContainElement(start());
    expect(end()).toHaveAccessibleDescription('Format: dd/mm/yyyy');
  });

  it('commits typed dates and reports out-of-order ranges', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    renderPicker({ onValueChange, startName: 'from', endName: 'to' });
    await user.type(start(), '10/12/2026{Enter}');
    expect(onValueChange).toHaveBeenLastCalledWith({ start: new Date(2026, 11, 10), end: null });
    await user.type(end(), '5/12/2026');
    await user.tab();
    expect(screen.getByRole('alert')).toHaveTextContent(
      'The end date must be on or after the start date.',
    );
    expect(end()).toHaveAttribute('aria-invalid', 'true');
    await user.clear(end());
    await user.type(end(), '15/12/2026');
    await user.tab();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(onValueChange).toHaveBeenLastCalledWith({
      start: new Date(2026, 11, 10),
      end: new Date(2026, 11, 15),
    });
    expect(end()).toHaveValue('15/12/2026');
    expect(document.querySelector('input[name="from"]')).toHaveValue('2026-12-10');
    expect(document.querySelector('input[name="to"]')).toHaveValue('2026-12-15');
  });

  it('flags text that is not a date', async () => {
    const user = userEvent.setup();
    renderPicker();
    await user.type(start(), 'soon');
    await user.tab();
    expect(screen.getByRole('alert')).toHaveTextContent('Enter valid dates as dd/mm/yyyy.');
    expect(start()).toHaveAttribute('aria-invalid', 'true');
  });

  it('picks a range in the calendar dialog and closes', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    renderPicker({ onValueChange });
    await user.click(screen.getByRole('button', { name: 'Choose dates' }));
    expect(screen.getByRole('dialog', { name: 'Choose dates' })).toBeInTheDocument();
    expect(screen.getAllByRole('grid')).toHaveLength(2);
    expect(screen.getByText('Choose the start date.')).toBeInTheDocument();
    await user.keyboard('{Enter}');
    expect(screen.getByText('Start: 14/12/2026. Now choose the end date.')).toBeInTheDocument();
    await user.keyboard('{ArrowDown}{Enter}');
    expect(onValueChange).toHaveBeenLastCalledWith({
      start: new Date(2026, 11, 14),
      end: new Date(2026, 11, 21),
    });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(start()).toHaveValue('14/12/2026');
    expect(end()).toHaveValue('21/12/2026');
    expect(screen.getByRole('button', { name: 'Choose dates' })).toHaveFocus();
  });

  it('applies presets', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    renderPicker({
      onValueChange,
      presets: [
        {
          label: 'Next 7 days',
          getRange: () => ({
            start: new Date(2026, 11, 14),
            end: addDays(new Date(2026, 11, 14), 6),
          }),
        },
      ],
    });
    await user.click(screen.getByRole('button', { name: 'Choose dates' }));
    await user.click(screen.getByRole('button', { name: 'Next 7 days' }));
    expect(onValueChange).toHaveBeenLastCalledWith({
      start: new Date(2026, 11, 14),
      end: new Date(2026, 11, 20),
    });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('opens with Alt+ArrowDown, toggles with the button and closes on Escape', async () => {
    const user = userEvent.setup();
    renderPicker();
    start().focus();
    await user.keyboard('{Alt>}{ArrowDown}{/Alt}');
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Choose dates' }));
    await user.click(screen.getByRole('button', { name: 'Choose dates' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('shows one month on narrow screens', async () => {
    const matchMedia = vi.spyOn(window, 'matchMedia').mockImplementation(
      (query: string) =>
        ({
          matches: query.includes('max-width'),
          media: query,
          addEventListener: () => undefined,
          removeEventListener: () => undefined,
        }) as unknown as MediaQueryList,
    );
    const user = userEvent.setup();
    renderPicker();
    await user.click(screen.getByRole('button', { name: 'Choose dates' }));
    expect(screen.getAllByRole('grid')).toHaveLength(1);
    matchMedia.mockRestore();
  });

  it('is inert when disabled', async () => {
    const user = userEvent.setup();
    renderPicker({ disabled: true });
    expect(start()).toBeDisabled();
    start().focus();
    await user.keyboard('{Alt>}{ArrowDown}{/Alt}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('has no axe violations while open', async () => {
    const user = userEvent.setup();
    const { baseElement } = renderPicker({
      defaultValue: { start: new Date(2026, 11, 2), end: new Date(2026, 11, 9) },
      presets: [{ label: 'Today', getRange: () => ({ start: new Date(), end: new Date() }) }],
    });
    await user.click(screen.getByRole('button', { name: 'Choose dates' }));
    await expectNoA11yViolations(baseElement);
  });
});
