import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef, useState, type ComponentProps } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { expectNoA11yViolations } from '../../test/axe';
import { Radio, RadioGroup } from './RadioGroup';

function Plans(props: Partial<ComponentProps<typeof RadioGroup>>) {
  return (
    <RadioGroup label="Plan" {...props}>
      <Radio value="free" description="For individuals">
        Free
      </Radio>
      <Radio value="pro" aside="$12/mo">
        Pro
      </Radio>
      <Radio value="team" disabled>
        Team
      </Radio>
    </RadioGroup>
  );
}

describe('RadioGroup', () => {
  it('renders a labelled group of radios sharing a name', () => {
    render(<Plans name="plan" />);
    expect(screen.getByRole('group', { name: 'Plan' })).toBeInTheDocument();
    const radios = screen.getAllByRole('radio');
    expect(radios).toHaveLength(3);
    for (const radio of radios) expect(radio).toHaveAttribute('name', 'plan');
    expect(screen.getByRole('radio', { name: 'Free' })).toHaveAccessibleDescription(
      'For individuals',
    );
  });

  it('selects on click and reports the value', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<Plans defaultValue="free" onValueChange={onValueChange} />);
    expect(screen.getByRole('radio', { name: 'Free' })).toBeChecked();
    await user.click(screen.getByText('Pro'));
    expect(screen.getByRole('radio', { name: 'Pro' })).toBeChecked();
    expect(onValueChange).toHaveBeenCalledWith('pro');
  });

  it('moves selection with arrow keys and skips disabled options', async () => {
    const user = userEvent.setup();
    render(<Plans defaultValue="free" />);
    await user.tab();
    expect(screen.getByRole('radio', { name: 'Free' })).toHaveFocus();
    await user.keyboard('{ArrowDown}');
    expect(screen.getByRole('radio', { name: 'Pro' })).toBeChecked();
    expect(screen.getByRole('radio', { name: 'Team' })).toBeDisabled();
  });

  it('supports controlled use', async () => {
    const user = userEvent.setup();
    function Controlled() {
      const [value, setValue] = useState<string | null>(null);
      return (
        <>
          <Plans value={value} onValueChange={setValue} />
          <output>{value ?? 'none'}</output>
        </>
      );
    }
    render(<Controlled />);
    expect(screen.getByRole('status')).toHaveTextContent('none');
    await user.click(screen.getByRole('radio', { name: 'Free' }));
    expect(screen.getByRole('status')).toHaveTextContent('free');
  });

  it('marks radios invalid and required and links the error to the group', () => {
    render(
      <Plans error="Choose a plan" required variant="cards" size="lg" orientation="horizontal" />,
    );
    const free = screen.getByRole('radio', { name: 'Free' });
    expect(free).toBeInvalid();
    expect(free).toBeRequired();
    expect(screen.getByRole('group', { name: 'Plan' })).toHaveAccessibleDescription(
      'Choose a plan',
    );
    expect(free.closest('label')).toHaveAttribute('data-variant', 'cards');
  });

  it('disables every option when the group is disabled and forwards radio refs', () => {
    const ref = createRef<HTMLInputElement>();
    const onChange = vi.fn();
    render(
      <RadioGroup label="Size" disabled>
        <Radio value="s" ref={ref} onChange={onChange}>
          Small
        </Radio>
      </RadioGroup>,
    );
    expect(ref.current).toBe(screen.getByRole('radio', { name: 'Small' }));
    expect(ref.current).toBeDisabled();
  });

  it('throws a helpful error outside a group', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => render(<Radio value="x">X</Radio>)).toThrow(
      'Radio must be rendered inside <RadioGroup>.',
    );
  });

  it('has no axe violations', async () => {
    const { container } = render(
      <Plans defaultValue="pro" variant="cards" description="Billed monthly" />,
    );
    await expectNoA11yViolations(container);
  });
});
