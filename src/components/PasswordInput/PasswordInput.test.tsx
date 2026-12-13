import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { expectNoA11yViolations } from '../../test/axe';
import { FormField } from '../FormField';
import { PasswordInput } from './PasswordInput';
import { estimatePasswordStrength } from './strength';

function getPasswordField(container: HTMLElement): HTMLInputElement {
  const input = container.querySelector('input');
  if (!input) throw new Error('no input');
  return input;
}

describe('estimatePasswordStrength', () => {
  it('scores length and variety and suggests improvements', () => {
    expect(estimatePasswordStrength('').score).toBe(0);
    const weak = estimatePasswordStrength('abc');
    expect(weak.score).toBeLessThanOrEqual(1);
    expect(weak.suggestions).toContain('Use at least 12 characters');
    const strong = estimatePasswordStrength('Correct-Horse-42-Battery');
    expect(strong.score).toBe(4);
    expect(strong.label).toBe('Very strong');
    expect(strong.suggestions).toEqual([]);
    expect(estimatePasswordStrength('Password1234!').score).toBeLessThan(
      estimatePasswordStrength('Zebra-Mango-7781').score,
    );
    expect(estimatePasswordStrength('aaaaaaaaaaaaB1!').score).toBeLessThan(4);
  });
});

describe('PasswordInput', () => {
  it('masks the value and toggles visibility with an accessible button', async () => {
    const user = userEvent.setup();
    const ref = createRef<HTMLInputElement>();
    const { container } = render(
      <FormField label="Password">
        <PasswordInput ref={ref} defaultValue="s3cret" />
      </FormField>,
    );
    const input = getPasswordField(container);
    expect(ref.current).toBe(input);
    expect(input).toHaveAttribute('type', 'password');
    expect(input).toHaveAttribute('autocomplete', 'current-password');
    const toggle = screen.getByRole('button', { name: 'Show password' });
    expect(toggle).toHaveAttribute('aria-pressed', 'false');
    await user.click(toggle);
    expect(input).toHaveAttribute('type', 'text');
    expect(toggle).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('textbox', { name: 'Password' })).toHaveValue('s3cret');
  });

  it('supports controlled value and visibility', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const onVisibleChange = vi.fn();
    const { container } = render(
      <PasswordInput
        aria-label="PIN"
        value="1234"
        onValueChange={onValueChange}
        visible={false}
        onVisibleChange={onVisibleChange}
      />,
    );
    const input = getPasswordField(container);
    await user.type(input, '5');
    expect(onValueChange).toHaveBeenCalledWith('12345');
    expect(input).toHaveValue('1234');
    await user.click(screen.getByRole('button', { name: 'Show password' }));
    expect(onVisibleChange).toHaveBeenCalledWith(true);
    expect(input).toHaveAttribute('type', 'password');
  });

  it('warns when Caps Lock is on and links the warning', () => {
    const onKeyDown = vi.fn();
    const onKeyUp = vi.fn();
    const onBlur = vi.fn();
    const { container } = render(
      <PasswordInput
        aria-label="Password"
        onKeyDown={onKeyDown}
        onKeyUp={onKeyUp}
        onBlur={onBlur}
      />,
    );
    const input = getPasswordField(container);
    fireEvent.keyDown(input, { key: 'A', modifierCapsLock: true });
    expect(screen.getByRole('status')).toHaveTextContent('Caps Lock is on');
    expect(input).toHaveAccessibleDescription('Caps Lock is on');
    fireEvent.keyUp(input, { key: 'A', modifierCapsLock: false });
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
    fireEvent.keyDown(input, { key: 'A', modifierCapsLock: true });
    fireEvent.blur(input);
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
    expect(onKeyDown).toHaveBeenCalled();
    expect(onKeyUp).toHaveBeenCalled();
    expect(onBlur).toHaveBeenCalled();
  });

  it('can disable Caps Lock detection', () => {
    const { container } = render(<PasswordInput aria-label="P" detectCapsLock={false} />);
    fireEvent.keyDown(getPasswordField(container), { key: 'A', modifierCapsLock: true });
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it('shows a strength meter with suggestions for new passwords', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const { container } = render(
      <PasswordInput aria-label="New password" showStrength onChange={onChange} />,
    );
    const input = getPasswordField(container);
    expect(input).toHaveAttribute('autocomplete', 'new-password');
    await user.type(input, 'abc');
    expect(screen.getByText(/Strength: Very weak/)).toHaveTextContent('Use at least 12 characters');
    expect(input).toHaveAccessibleDescription(/Strength: Very weak/);
    await user.clear(input);
    await user.type(input, 'Correct-Horse-42-Battery');
    expect(screen.getByText('Strength: Very strong')).toBeInTheDocument();
    expect(onChange).toHaveBeenCalled();
  });

  it('accepts a custom strength estimator', async () => {
    const user = userEvent.setup();
    const { container } = render(
      <PasswordInput
        aria-label="P"
        showStrength
        getStrength={() => ({ score: 2, label: 'Okay', suggestions: ['Try harder'] })}
      />,
    );
    await user.type(getPasswordField(container), 'x');
    expect(screen.getByText('Strength: Okay. Try harder.')).toBeInTheDocument();
  });

  it('disables the toggle with the field', () => {
    render(<PasswordInput aria-label="P" disabled />);
    expect(screen.getByRole('button', { name: 'Show password' })).toBeDisabled();
  });

  it('has no axe violations', async () => {
    const { container } = render(
      <FormField label="New password" description="At least 12 characters">
        <PasswordInput showStrength defaultValue="hunter2" />
      </FormField>,
    );
    await expectNoA11yViolations(container);
  });
});
