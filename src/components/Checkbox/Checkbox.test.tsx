import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef, useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { expectNoA11yViolations } from '../../test/axe';
import { Checkbox, CheckboxGroup } from './Checkbox';

describe('Checkbox', () => {
  it('toggles uncontrolled with click and Space', async () => {
    const user = userEvent.setup();
    const onCheckedChange = vi.fn();
    const ref = createRef<HTMLInputElement>();
    render(
      <Checkbox ref={ref} onCheckedChange={onCheckedChange}>
        Accept terms
      </Checkbox>,
    );
    const checkbox = screen.getByRole('checkbox', { name: 'Accept terms' });
    expect(ref.current).toBe(checkbox);
    await user.click(checkbox);
    expect(checkbox).toBeChecked();
    expect(onCheckedChange).toHaveBeenLastCalledWith(true);
    await user.keyboard(' ');
    expect(checkbox).not.toBeChecked();
  });

  it('clicking the label text toggles the checkbox', async () => {
    const user = userEvent.setup();
    render(<Checkbox defaultChecked>Remember me</Checkbox>);
    await user.click(screen.getByText('Remember me'));
    expect(screen.getByRole('checkbox')).not.toBeChecked();
  });

  it('is controlled when checked is provided', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <Checkbox checked onChange={onChange}>
        Locked on
      </Checkbox>,
    );
    await user.click(screen.getByRole('checkbox'));
    expect(onChange).toHaveBeenCalled();
    expect(screen.getByRole('checkbox')).toBeChecked();
  });

  it('shows an indeterminate state', () => {
    const { rerender } = render(<Checkbox indeterminate>Select all</Checkbox>);
    expect(screen.getByRole('checkbox')).toBePartiallyChecked();
    rerender(<Checkbox indeterminate={false}>Select all</Checkbox>);
    expect(screen.getByRole('checkbox')).not.toBePartiallyChecked();
  });

  it('links the description and reflects invalid, required and disabled', () => {
    render(
      <Checkbox description="We email once a month." invalid required disabled size="lg">
        Newsletter
      </Checkbox>,
    );
    const checkbox = screen.getByRole('checkbox', { name: 'Newsletter' });
    expect(checkbox).toHaveAccessibleDescription('We email once a month.');
    expect(checkbox).toBeInvalid();
    expect(checkbox).toBeRequired();
    expect(checkbox).toBeDisabled();
    expect(checkbox.closest('label')).toHaveAttribute('data-size', 'lg');
  });

  it('works without a visible label when given aria-label', () => {
    render(<Checkbox aria-label="Select row 1" />);
    expect(screen.getByRole('checkbox', { name: 'Select row 1' })).toBeInTheDocument();
  });
});

describe('CheckboxGroup', () => {
  it('manages an array value with a legend', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <CheckboxGroup
        label="Toppings"
        name="toppings"
        defaultValue={['cheese']}
        onValueChange={onValueChange}
      >
        <Checkbox value="cheese">Cheese</Checkbox>
        <Checkbox value="olives">Olives</Checkbox>
      </CheckboxGroup>,
    );
    expect(screen.getByRole('group', { name: 'Toppings' })).toBeInTheDocument();
    const olives = screen.getByRole('checkbox', { name: 'Olives' });
    expect(screen.getByRole('checkbox', { name: 'Cheese' })).toBeChecked();
    expect(olives).toHaveAttribute('name', 'toppings');
    await user.click(olives);
    expect(onValueChange).toHaveBeenLastCalledWith(['cheese', 'olives']);
    await user.click(screen.getByRole('checkbox', { name: 'Cheese' }));
    expect(onValueChange).toHaveBeenLastCalledWith(['olives']);
  });

  it('supports controlled value with a select-all checkbox', async () => {
    const user = userEvent.setup();
    const all = ['a', 'b', 'c'];
    function SelectAll() {
      const [value, setValue] = useState<string[]>(['a']);
      const allChecked = value.length === all.length;
      return (
        <CheckboxGroup
          label="Items"
          value={value}
          onValueChange={setValue}
          orientation="horizontal"
        >
          <Checkbox
            checked={allChecked}
            indeterminate={value.length > 0 && !allChecked}
            onCheckedChange={(checked) => setValue(checked ? all : [])}
          >
            All
          </Checkbox>
          {all.map((item) => (
            <Checkbox key={item} value={item}>
              {item.toUpperCase()}
            </Checkbox>
          ))}
        </CheckboxGroup>
      );
    }
    render(<SelectAll />);
    const selectAll = screen.getByRole('checkbox', { name: 'All' });
    expect(selectAll).toBePartiallyChecked();
    await user.click(selectAll);
    expect(screen.getByRole('checkbox', { name: 'C' })).toBeChecked();
    await user.click(selectAll);
    expect(screen.getByRole('checkbox', { name: 'A' })).not.toBeChecked();
  });

  it('marks every checkbox invalid when the group has an error, and disables them', () => {
    render(
      <CheckboxGroup label="Days" error="Pick at least one day" disabled size="sm">
        <Checkbox value="mon">Monday</Checkbox>
      </CheckboxGroup>,
    );
    const checkbox = screen.getByRole('checkbox', { name: 'Monday' });
    expect(checkbox).toBeInvalid();
    expect(checkbox).toBeDisabled();
    expect(screen.getByRole('group', { name: 'Days' })).toHaveAccessibleDescription(
      'Pick at least one day',
    );
  });

  it('has no axe violations', async () => {
    const { container } = render(
      <CheckboxGroup label="Notifications" description="Choose channels">
        <Checkbox value="email" description="Daily digest">
          Email
        </Checkbox>
        <Checkbox value="sms">SMS</Checkbox>
      </CheckboxGroup>,
    );
    await expectNoA11yViolations(container);
  });
});
