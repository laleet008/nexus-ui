import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { expectNoA11yViolations } from '../../test/axe';
import { FormField } from '../FormField';
import { PinInput } from './PinInput';

function boxes() {
  return screen.getAllByRole('textbox');
}

function values() {
  return boxes().map((box) => (box as HTMLInputElement).value);
}

async function flush() {
  await act(async () => {
    await Promise.resolve();
  });
}

describe('PinInput', () => {
  it('renders a labelled group of boxes', () => {
    render(
      <FormField label="Verification code" description="We sent it to your phone">
        <PinInput length={4} />
      </FormField>,
    );
    const group = screen.getByRole('group', { name: 'Verification code' });
    expect(group).toHaveAccessibleDescription('We sent it to your phone');
    expect(boxes()).toHaveLength(4);
    expect(boxes()[0]).toHaveAccessibleName('Digit 1 of 4');
    expect(boxes()[0]).toHaveAttribute('inputmode', 'numeric');
  });

  it('advances as the user types and calls onComplete', async () => {
    const user = userEvent.setup();
    const onComplete = vi.fn();
    const onValueChange = vi.fn();
    render(
      <PinInput
        aria-label="Code"
        length={4}
        onComplete={onComplete}
        onValueChange={onValueChange}
      />,
    );
    await user.click(boxes()[0]!);
    await user.keyboard('12');
    await flush();
    expect(values()).toEqual(['1', '2', '', '']);
    expect(boxes()[2]).toHaveFocus();
    await user.keyboard('34');
    await flush();
    expect(onValueChange).toHaveBeenLastCalledWith('1234');
    expect(onComplete).toHaveBeenCalledWith('1234');
    expect(screen.getByRole('group')).toHaveAttribute('data-complete');
  });

  it('ignores characters outside the allowed type', async () => {
    const user = userEvent.setup();
    render(<PinInput aria-label="Code" length={3} />);
    await user.click(boxes()[0]!);
    await user.keyboard('a!7');
    await flush();
    expect(values()).toEqual(['7', '', '']);
  });

  it('accepts letters in alphanumeric mode', async () => {
    const user = userEvent.setup();
    render(<PinInput aria-label="Code" length={3} type="alphanumeric" />);
    expect(boxes()[0]).toHaveAccessibleName('Character 1 of 3');
    await user.click(boxes()[0]!);
    await user.keyboard('a9Z');
    await flush();
    expect(values()).toEqual(['a', '9', 'Z']);
  });

  it('distributes a pasted code across the boxes', async () => {
    const user = userEvent.setup();
    const onComplete = vi.fn();
    render(<PinInput aria-label="Code" length={6} onComplete={onComplete} />);
    await user.click(boxes()[0]!);
    await user.paste('12-34 56');
    await flush();
    expect(values()).toEqual(['1', '2', '3', '4', '5', '6']);
    expect(onComplete).toHaveBeenCalledWith('123456');
    expect(boxes()[5]).toHaveFocus();
  });

  it('fills every box when the first one is autofilled', async () => {
    render(<PinInput aria-label="Code" length={4} otp />);
    const first = boxes()[0]!;
    expect(first).toHaveAttribute('autocomplete', 'one-time-code');
    expect(boxes()[1]).toHaveAttribute('autocomplete', 'off');
    const user = userEvent.setup();
    await user.type(first, '9876', { initialSelectionStart: 0, initialSelectionEnd: 1 });
    await flush();
    expect(values().join('')).toBe('9876');
  });

  it('replaces the character in a filled box', async () => {
    const user = userEvent.setup();
    render(<PinInput aria-label="Code" length={4} defaultValue="1234" />);
    await user.click(boxes()[1]!);
    await user.keyboard('9');
    await flush();
    expect(values()).toEqual(['1', '9', '3', '4']);
    expect(boxes()[2]).toHaveFocus();
  });

  it('handles Backspace, Delete and arrow navigation', async () => {
    const user = userEvent.setup();
    render(<PinInput aria-label="Code" length={4} defaultValue="123" />);
    // Focus lands on the first empty box.
    await user.tab();
    expect(boxes()[3]).toHaveFocus();
    await user.keyboard('{Backspace}');
    await flush();
    expect(values()).toEqual(['1', '2', '', '']);
    expect(boxes()[2]).toHaveFocus();
    await user.keyboard('{ArrowLeft}{ArrowLeft}');
    expect(boxes()[0]).toHaveFocus();
    await user.keyboard('{ArrowRight}');
    expect(boxes()[1]).toHaveFocus();
    await user.keyboard('{Delete}');
    await flush();
    expect(values()).toEqual(['1', '', '', '']);
    await user.keyboard('{Home}');
    expect(boxes()[0]).toHaveFocus();
    await user.keyboard('{End}');
    expect(boxes()[1]).toHaveFocus();
    await user.keyboard('{Backspace}');
    await flush();
    expect(values()).toEqual(['', '', '', '']);
    expect(boxes()[0]).toHaveFocus();
  });

  it('clears a filled box when its value is removed', async () => {
    const user = userEvent.setup();
    render(<PinInput aria-label="Code" length={3} defaultValue="12" />);
    await user.click(boxes()[1]!);
    await user.clear(boxes()[1]!);
    await flush();
    expect(values()).toEqual(['1', '', '']);
  });

  it('redirects focus from boxes past the first empty one', async () => {
    const user = userEvent.setup();
    render(<PinInput aria-label="Code" length={4} defaultValue="1" />);
    await user.click(boxes()[3]!);
    expect(boxes()[1]).toHaveFocus();
    expect(boxes().filter((box) => box.tabIndex === 0)).toEqual([boxes()[1]]);
  });

  it('mirrors arrows in right-to-left layouts', async () => {
    const user = userEvent.setup();
    render(
      <div dir="rtl">
        <PinInput aria-label="Code" length={3} defaultValue="12" />
      </div>,
    );
    await user.click(boxes()[2]!);
    await user.keyboard('{ArrowRight}');
    expect(boxes()[1]).toHaveFocus();
    await user.keyboard('{ArrowLeft}');
    expect(boxes()[2]).toHaveFocus();
  });

  it('supports masking, names, disabled and invalid states', () => {
    const { container } = render(
      <PinInput aria-label="PIN" length={4} mask name="pin" defaultValue="12" disabled invalid />,
    );
    const inputs = container.querySelectorAll('input:not([type="hidden"])');
    expect(inputs[0]).toHaveAttribute('type', 'password');
    expect(inputs[0]).toBeDisabled();
    expect(inputs[0]).toHaveAttribute('aria-invalid', 'true');
    expect(container.querySelector('input[type="hidden"]')).toHaveValue('12');
  });

  it('works as a controlled input', async () => {
    const user = userEvent.setup();
    function Controlled() {
      const [code, setCode] = useState('');
      return (
        <>
          <PinInput aria-label="Code" length={4} value={code} onValueChange={setCode} />
          <button type="button" onClick={() => setCode('4321')}>
            Fill
          </button>
        </>
      );
    }
    render(<Controlled />);
    await user.click(screen.getByRole('button', { name: 'Fill' }));
    expect(values()).toEqual(['4', '3', '2', '1']);
  });

  it('uses custom box labels and links the FormField label to the first box', async () => {
    const user = userEvent.setup();
    render(
      <FormField label="Backup code">
        <PinInput length={2} getInputLabel={(index) => `Backup character ${String(index + 1)}`} />
      </FormField>,
    );
    expect(boxes()[1]).toHaveAccessibleName('Backup character 2');
    await user.click(screen.getByText('Backup code'));
    expect(boxes()[0]).toHaveFocus();
  });

  it('has no axe violations', async () => {
    const { container } = render(
      <FormField label="Code" error="That code has expired">
        <PinInput length={4} defaultValue="12" />
      </FormField>,
    );
    await expectNoA11yViolations(container);
  });
});
