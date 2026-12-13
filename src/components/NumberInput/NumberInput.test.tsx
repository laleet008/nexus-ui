import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef, useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { expectNoA11yViolations } from '../../test/axe';
import { FormField } from '../FormField';
import { NumberInput } from './NumberInput';
import { createNumberFormatter } from './numberFormat';

describe('createNumberFormatter', () => {
  it('parses group and decimal separators for the locale', () => {
    const en = createNumberFormatter('en-US');
    expect(en.parse('1,234.5')).toBe(1234.5);
    expect(en.parse('-12')).toBe(-12);
    expect(en.parse('(12)')).toBe(-12);
    expect(en.parse('')).toBeNull();
    expect(en.parse('-')).toBeNull();
    expect(en.parse('abc')).toBeNull();
    expect(en.parse('1.2.3')).toBeNull();
    const de = createNumberFormatter('de-DE');
    expect(de.parse('1.234,5')).toBe(1234.5);
    expect(de.format(1234.5)).toBe('1.234,5');
  });

  it('handles currency and percent styles', () => {
    const eur = createNumberFormatter('en-US', { style: 'currency', currency: 'EUR' });
    expect(eur.format(12)).toBe('€12.00');
    expect(eur.parse('€1,200.50')).toBe(1200.5);
    const pct = createNumberFormatter('en-US', { style: 'percent' });
    expect(pct.parse('25%')).toBe(0.25);
  });
});

describe('NumberInput', () => {
  it('exposes spinbutton semantics with bounds', () => {
    const ref = createRef<HTMLInputElement>();
    render(
      <NumberInput ref={ref} aria-label="Guests" defaultValue={2} min={1} max={8} locale="en-US" />,
    );
    const spin = screen.getByRole('spinbutton', { name: 'Guests' });
    expect(ref.current).toBe(spin);
    expect(spin).toHaveValue('2');
    expect(spin).toHaveAttribute('aria-valuenow', '2');
    expect(spin).toHaveAttribute('aria-valuemin', '1');
    expect(spin).toHaveAttribute('aria-valuemax', '8');
    expect(spin).toHaveAttribute('inputmode', 'numeric');
  });

  it('steps with arrows, Shift+arrows, Page keys, Home and End', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <NumberInput
        aria-label="Qty"
        defaultValue={5}
        min={0}
        max={100}
        locale="en-US"
        onValueChange={onValueChange}
      />,
    );
    const spin = screen.getByRole('spinbutton');
    await user.click(spin);
    await user.keyboard('{ArrowUp}');
    expect(spin).toHaveValue('6');
    await user.keyboard('{Shift>}{ArrowUp}{/Shift}');
    expect(spin).toHaveValue('16');
    await user.keyboard('{PageDown}');
    expect(spin).toHaveValue('6');
    await user.keyboard('{End}');
    expect(spin).toHaveValue('100');
    await user.keyboard('{ArrowUp}');
    expect(spin).toHaveValue('100');
    await user.keyboard('{Home}');
    expect(spin).toHaveValue('0');
    await user.keyboard('{ArrowDown}{PageUp}{Shift>}{ArrowDown}{/Shift}');
    expect(spin).toHaveValue('0');
    expect(onValueChange).toHaveBeenLastCalledWith(0);
  });

  it('uses the stepper buttons and disables them at the bounds', async () => {
    const user = userEvent.setup();
    render(<NumberInput aria-label="Nights" defaultValue={1} min={1} max={2} locale="en-US" />);
    const decrease = screen.getByRole('button', { name: 'Decrease' });
    const increase = screen.getByRole('button', { name: 'Increase' });
    expect(decrease).toBeDisabled();
    expect(increase).toHaveAttribute('tabindex', '-1');
    await user.click(increase);
    expect(screen.getByRole('spinbutton')).toHaveValue('2');
    expect(screen.getByRole('spinbutton')).toHaveFocus();
    expect(increase).toBeDisabled();
    await user.click(decrease);
    expect(screen.getByRole('spinbutton')).toHaveValue('1');
  });

  it('parses typed text, clamps and snaps on blur', async () => {
    const user = userEvent.setup();
    render(<NumberInput aria-label="Score" min={0} max={10} step={0.5} locale="en-US" />);
    const spin = screen.getByRole('spinbutton');
    expect(spin).toHaveAttribute('inputmode', 'decimal');
    await user.type(spin, '7.3');
    expect(spin).toHaveAttribute('aria-valuenow', '7.3');
    await user.tab();
    expect(spin).toHaveValue('7.5');
    await user.clear(spin);
    await user.type(spin, '42');
    await user.tab();
    expect(spin).toHaveValue('10');
    await user.clear(spin);
    await user.type(spin, 'abc');
    await user.tab();
    expect(spin).toHaveValue('');
    expect(spin).not.toHaveAttribute('aria-valuenow');
  });

  it('commits on Enter and keeps unclamped values when clampOnBlur is false', async () => {
    const user = userEvent.setup();
    render(<NumberInput aria-label="Raw" max={5} clampOnBlur={false} locale="en-US" />);
    const spin = screen.getByRole('spinbutton');
    await user.type(spin, '9');
    await user.tab();
    expect(spin).toHaveValue('9');
    await user.clear(spin);
    await user.type(spin, '3{Enter}');
    expect(spin).toHaveValue('3');
  });

  it('starts from zero or the bound when stepping an empty field', async () => {
    const user = userEvent.setup();
    render(
      <>
        <NumberInput aria-label="A" locale="en-US" />
        <NumberInput aria-label="B" min={10} locale="en-US" />
      </>,
    );
    await user.click(screen.getByRole('spinbutton', { name: 'A' }));
    await user.keyboard('{ArrowUp}');
    expect(screen.getByRole('spinbutton', { name: 'A' })).toHaveValue('0');
    await user.click(screen.getByRole('spinbutton', { name: 'B' }));
    await user.keyboard('{ArrowDown}');
    expect(screen.getByRole('spinbutton', { name: 'B' })).toHaveValue('10');
    await user.keyboard('{Home}{End}');
    expect(screen.getByRole('spinbutton', { name: 'B' })).toHaveValue('10');
  });

  it('formats currency values and exposes the formatted text', () => {
    render(
      <NumberInput
        aria-label="Budget"
        defaultValue={1250}
        locale="en-US"
        formatOptions={{ style: 'currency', currency: 'USD' }}
        step={0.01}
      />,
    );
    const spin = screen.getByRole('spinbutton');
    expect(spin).toHaveValue('$1,250.00');
    expect(spin).toHaveAttribute('aria-valuetext', '$1,250.00');
  });

  it('supports controlled use and submits the raw value through a hidden input', async () => {
    const user = userEvent.setup();
    function Controlled() {
      const [value, setValue] = useState<number | null>(3);
      return (
        <form aria-label="order">
          <NumberInput
            aria-label="Count"
            value={value}
            onValueChange={setValue}
            name="count"
            locale="en-US"
          />
          <output>{value ?? 'empty'}</output>
        </form>
      );
    }
    const { container } = render(<Controlled />);
    await user.click(screen.getByRole('spinbutton'));
    await user.keyboard('{ArrowUp}');
    expect(screen.getByRole('status')).toHaveTextContent('4');
    expect(container.querySelector('input[type="hidden"]')).toHaveValue('4');
  });

  it('ignores stepping when disabled or read-only and hides the stepper on request', async () => {
    const user = userEvent.setup();
    const { rerender } = render(
      <NumberInput aria-label="Fixed" defaultValue={1} readOnly locale="en-US" />,
    );
    await user.click(screen.getByRole('spinbutton'));
    await user.keyboard('{ArrowUp}');
    expect(screen.getByRole('spinbutton')).toHaveValue('1');
    expect(screen.getByRole('button', { name: 'Increase' })).toBeDisabled();
    rerender(<NumberInput aria-label="Fixed" defaultValue={1} hideStepper locale="en-US" />);
    expect(screen.queryByRole('button', { name: 'Increase' })).not.toBeInTheDocument();
  });

  it('respects a consumer onKeyDown that prevents default', async () => {
    const user = userEvent.setup();
    render(
      <NumberInput
        aria-label="Locked"
        defaultValue={1}
        locale="en-US"
        onKeyDown={(e) => e.preventDefault()}
      />,
    );
    await user.click(screen.getByRole('spinbutton'));
    await user.keyboard('{ArrowUp}');
    expect(screen.getByRole('spinbutton')).toHaveValue('1');
  });

  it('has no axe violations', async () => {
    const { container } = render(
      <FormField label="Adults" description="Ages 13 and over">
        <NumberInput defaultValue={2} min={1} max={9} locale="en-US" />
      </FormField>,
    );
    await expectNoA11yViolations(container);
  });
});
