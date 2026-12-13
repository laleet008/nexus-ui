import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { expectNoA11yViolations } from '../../test/axe';
import { FormField } from '../FormField';
import { DatePicker } from './DatePicker';

function renderPicker(props: Partial<Parameters<typeof DatePicker>[0]> = {}) {
  return render(
    <FormField label="Start date">
      <DatePicker locale="en-GB" {...props} />
    </FormField>,
  );
}

function input() {
  return screen.getByRole('textbox', { name: 'Start date' });
}

describe('DatePicker', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date(2026, 11, 14, 9));
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('shows the locale format as placeholder and description', () => {
    renderPicker();
    expect(input()).toHaveAttribute('placeholder', 'dd/mm/yyyy');
    expect(input()).toHaveAccessibleDescription('Format: dd/mm/yyyy');
  });

  it('parses typed dates on blur and Enter', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    renderPicker({ onValueChange, name: 'start' });
    await user.type(input(), '3/4/2026');
    await user.tab();
    expect(onValueChange).toHaveBeenLastCalledWith(new Date(2026, 3, 3));
    expect(input()).toHaveValue('03/04/2026');
    expect(document.querySelector('input[name="start"]')).toHaveValue('2026-04-03');
    await user.clear(input());
    await user.type(input(), '2026-05-01{Enter}');
    expect(onValueChange).toHaveBeenLastCalledWith(new Date(2026, 4, 1));
    await user.clear(input());
    await user.tab();
    expect(onValueChange).toHaveBeenLastCalledWith(null);
  });

  it('flags text that is not a valid or available date', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    renderPicker({ onValueChange, min: new Date(2026, 0, 1) });
    await user.type(input(), '31/02/2026');
    await user.tab();
    expect(input()).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByRole('alert')).toHaveTextContent(
      'Enter a valid date as dd/mm/yyyy that can be selected.',
    );
    expect(input()).toHaveAccessibleDescription(/Enter a valid date/);
    await user.clear(input());
    await user.type(input(), '01/12/2025');
    await user.tab();
    expect(screen.getByRole('alert')).toBeInTheDocument();
    await user.clear(input());
    await user.type(input(), '01/12/2026');
    await user.tab();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(onValueChange).toHaveBeenCalledOnce();
  });

  it('opens a calendar dialog focused on the selected date and picks a day', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    renderPicker({ defaultValue: new Date(2026, 11, 3), onValueChange });
    const trigger = screen.getByRole('button', { name: 'Choose date, selected 03/12/2026' });
    expect(trigger).toHaveAttribute('aria-haspopup', 'dialog');
    await user.click(trigger);
    const dialog = screen.getByRole('dialog', { name: 'Choose date' });
    expect(dialog).toBeInTheDocument();
    expect(document.activeElement).toHaveAttribute('data-day', '2026-12-03');
    await user.keyboard('{ArrowRight}{Enter}');
    expect(onValueChange).toHaveBeenLastCalledWith(new Date(2026, 11, 4));
    expect(input()).toHaveValue('04/12/2026');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Choose date/ })).toHaveFocus();
  });

  it('closes on Escape and returns focus to the button', async () => {
    const user = userEvent.setup();
    renderPicker();
    await user.click(screen.getByRole('button', { name: 'Choose date' }));
    expect(document.activeElement).toHaveAttribute('data-day', '2026-12-14');
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Choose date' })).toHaveFocus();
  });

  it('opens with Alt+ArrowDown and offers Today and Clear', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    renderPicker({ onValueChange });
    input().focus();
    await user.keyboard('{Alt>}{ArrowDown}{/Alt}');
    expect(screen.getByRole('button', { name: 'Clear' })).toBeDisabled();
    await user.click(screen.getByRole('button', { name: 'Today' }));
    expect(onValueChange).toHaveBeenLastCalledWith(new Date(2026, 11, 14));
    expect(input()).toHaveValue('14/12/2026');
    await user.click(screen.getByRole('button', { name: /Choose date/ }));
    await user.click(screen.getByRole('button', { name: 'Clear' }));
    expect(onValueChange).toHaveBeenLastCalledWith(null);
    expect(input()).toHaveValue('');
  });

  it('disables Today when today is unavailable and hides the footer on request', async () => {
    const user = userEvent.setup();
    const { rerender } = renderPicker({ max: new Date(2026, 11, 1) });
    await user.click(screen.getByRole('button', { name: 'Choose date' }));
    expect(screen.getByRole('button', { name: 'Today' })).toBeDisabled();
    rerender(
      <FormField label="Start date">
        <DatePicker locale="en-GB" showFooter={false} />
      </FormField>,
    );
    expect(screen.queryByRole('button', { name: 'Today' })).not.toBeInTheDocument();
  });

  it('follows a controlled value', async () => {
    const user = userEvent.setup();
    function Controlled() {
      const [date, setDate] = useState<Date | null>(null);
      return (
        <>
          <FormField label="Start date">
            <DatePicker locale="en-US" value={date} onValueChange={setDate} />
          </FormField>
          <button type="button" onClick={() => setDate(new Date(2027, 0, 2))}>
            Set
          </button>
        </>
      );
    }
    render(<Controlled />);
    await user.click(screen.getByRole('button', { name: 'Set' }));
    expect(input()).toHaveValue('01/02/2027');
  });

  it('cannot open when disabled or read-only', async () => {
    const user = userEvent.setup();
    const { rerender } = renderPicker({ disabled: true });
    expect(screen.getByRole('button', { name: 'Choose date' })).toBeDisabled();
    rerender(
      <FormField label="Start date">
        <DatePicker locale="en-GB" readOnly />
      </FormField>,
    );
    input().focus();
    await user.keyboard('{Alt>}{ArrowDown}{/Alt}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('has no axe violations while open', async () => {
    const user = userEvent.setup();
    const { baseElement } = renderPicker({ defaultValue: new Date(2026, 11, 20) });
    await user.click(screen.getByRole('button', { name: /Choose date/ }));
    await expectNoA11yViolations(baseElement);
  });
});
