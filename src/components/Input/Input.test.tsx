import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef, useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { SearchIcon } from '../../icons';
import { expectNoA11yViolations } from '../../test/axe';
import { FormField } from '../FormField';
import { Input } from './Input';

describe('Input', () => {
  it('renders a text input and forwards refs to the native element', () => {
    const ref = createRef<HTMLInputElement>();
    render(<Input ref={ref} aria-label="Name" placeholder="Jane" />);
    const input = screen.getByRole('textbox', { name: 'Name' });
    expect(ref.current).toBe(input);
    expect(input).toHaveAttribute('type', 'text');
    expect(input).toHaveAttribute('placeholder', 'Jane');
  });

  it('works uncontrolled and controlled', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Input aria-label="Free" defaultValue="a" onChange={onChange} />);
    const free = screen.getByRole('textbox', { name: 'Free' });
    await user.type(free, 'bc');
    expect(free).toHaveValue('abc');
    expect(onChange).toHaveBeenCalledTimes(2);

    function Controlled() {
      const [value, setValue] = useState('');
      return (
        <Input
          aria-label="Upper"
          value={value}
          onChange={(e) => setValue(e.target.value.toUpperCase())}
        />
      );
    }
    render(<Controlled />);
    const upper = screen.getByRole('textbox', { name: 'Upper' });
    await user.type(upper, 'hey');
    expect(upper).toHaveValue('HEY');
  });

  it('integrates with FormField for label, description and error', () => {
    render(
      <FormField label="Email" description="Work email" error="Invalid email" required>
        <Input type="email" />
      </FormField>,
    );
    const input = screen.getByRole('textbox', { name: 'Email' });
    expect(input).toBeRequired();
    expect(input).toBeInvalid();
    expect(input).toHaveAccessibleDescription('Work email Invalid email');
    expect(input.parentElement).toHaveAttribute('data-invalid');
  });

  it('reflects disabled, read-only and size on the wrapper', () => {
    const { rerender } = render(
      <Input aria-label="X" disabled size="lg" wrapperProps={{ 'data-testid': 'w' }} />,
    );
    expect(screen.getByRole('textbox')).toBeDisabled();
    expect(screen.getByTestId('w')).toHaveAttribute('data-disabled');
    expect(screen.getByTestId('w')).toHaveAttribute('data-size', 'lg');
    rerender(<Input aria-label="X" readOnly wrapperProps={{ 'data-testid': 'w' }} />);
    expect(screen.getByRole('textbox')).toHaveAttribute('readonly');
    expect(screen.getByTestId('w')).toHaveAttribute('data-readonly');
  });

  it('renders adornments and focuses the input when the wrapper is clicked', async () => {
    const user = userEvent.setup();
    const onMouseDown = vi.fn();
    render(
      <Input
        aria-label="Amount"
        startAdornment="$"
        endAdornment={<button type="button">Max</button>}
        wrapperProps={{ 'data-testid': 'w', onMouseDown }}
      />,
    );
    expect(screen.getByText('$')).toBeInTheDocument();
    await user.click(screen.getByText('$'));
    expect(screen.getByRole('textbox', { name: 'Amount' })).toHaveFocus();
    expect(onMouseDown).toHaveBeenCalled();
    await user.click(screen.getByRole('button', { name: 'Max' }));
    expect(screen.getByRole('button', { name: 'Max' })).toHaveFocus();
  });

  it('passes native attributes like htmlSize, name and autocomplete', () => {
    render(<Input aria-label="Zip" htmlSize={6} name="zip" autoComplete="postal-code" invalid />);
    const input = screen.getByRole('textbox', { name: 'Zip' });
    expect(input).toHaveAttribute('size', '6');
    expect(input).toHaveAttribute('name', 'zip');
    expect(input).toHaveAttribute('autocomplete', 'postal-code');
    expect(input).toBeInvalid();
  });

  it('has no axe violations', async () => {
    const { container } = render(
      <FormField label="Search" description="Find people">
        <Input startAdornment={<SearchIcon />} />
      </FormField>,
    );
    await expectNoA11yViolations(container);
  });
});
