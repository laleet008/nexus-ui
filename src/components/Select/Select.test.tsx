import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import type { ListboxOption } from '../../primitives/listbox';
import { expectNoA11yViolations } from '../../test/axe';
import { FormField } from '../FormField';
import { Select } from './Select';

const fruits: ListboxOption[] = [
  { value: 'apple', label: 'Apple' },
  { value: 'banana', label: 'Banana', description: 'Yellow and curved' },
  { value: 'blueberry', label: 'Blueberry' },
  { value: 'cherry', label: 'Cherry', disabled: true },
  { value: 'date', label: 'Date' },
];

function renderSelect(props: Partial<Parameters<typeof Select>[0]> = {}) {
  return render(
    <FormField label="Fruit">
      <Select options={fruits} {...props} />
    </FormField>,
  );
}

function active() {
  const trigger = screen.getByRole('combobox');
  const id = trigger.getAttribute('aria-activedescendant');
  return id ? document.getElementById(id) : null;
}

describe('Select', () => {
  it('renders a labelled select-only combobox with a placeholder', () => {
    renderSelect({ placeholder: 'Pick a fruit' });
    const trigger = screen.getByRole('combobox', { name: 'Fruit' });
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    expect(trigger).toHaveAttribute('aria-haspopup', 'listbox');
    expect(trigger).toHaveTextContent('Pick a fruit');
    expect(trigger).toHaveAttribute('data-placeholder');
  });

  it('opens on click and selects an option with the pointer', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    renderSelect({ onValueChange });
    await user.click(screen.getByRole('combobox'));
    const listbox = screen.getByRole('listbox', { name: 'Fruit' });
    expect(screen.getByRole('combobox')).toHaveAttribute('aria-controls', listbox.id);
    await user.click(within(listbox).getByRole('option', { name: /Banana/ }));
    expect(onValueChange).toHaveBeenCalledWith('banana');
    expect(screen.getByRole('combobox')).toHaveTextContent('Banana');
    expect(screen.getByRole('combobox')).toHaveFocus();
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  });

  it('moves through enabled options with the keyboard and selects with Enter', async () => {
    const user = userEvent.setup();
    renderSelect();
    screen.getByRole('combobox').focus();
    await user.keyboard('{ArrowDown}');
    expect(active()).toHaveTextContent('Apple');
    await user.keyboard('{ArrowDown}{ArrowDown}{ArrowDown}');
    // Cherry is disabled and skipped.
    expect(active()).toHaveTextContent('Date');
    await user.keyboard('{ArrowDown}');
    expect(active()).toHaveTextContent('Date');
    await user.keyboard('{Home}');
    expect(active()).toHaveTextContent('Apple');
    await user.keyboard('{End}{ArrowUp}');
    expect(active()).toHaveTextContent('Blueberry');
    await user.keyboard('{Enter}');
    expect(screen.getByRole('combobox')).toHaveTextContent('Blueberry');
    expect(screen.getByRole('combobox')).toHaveAttribute('aria-expanded', 'false');
  });

  it('opens on the selected option and marks it selected', async () => {
    const user = userEvent.setup();
    renderSelect({ defaultValue: 'date' });
    screen.getByRole('combobox').focus();
    await user.keyboard('{Enter}');
    expect(active()).toHaveTextContent('Date');
    expect(screen.getByRole('option', { name: 'Date' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('option', { name: 'Apple' })).toHaveAttribute('aria-selected', 'false');
    expect(screen.getByRole('option', { name: 'Cherry' })).toHaveAttribute('aria-disabled', 'true');
  });

  it('opens at the ends with Home and End', async () => {
    const user = userEvent.setup();
    renderSelect();
    screen.getByRole('combobox').focus();
    await user.keyboard('{End}');
    expect(active()).toHaveTextContent('Date');
    await user.keyboard('{Escape}{Home}');
    expect(active()).toHaveTextContent('Apple');
  });

  it('closes with Escape without changing the value', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    renderSelect({ onValueChange });
    screen.getByRole('combobox').focus();
    await user.keyboard('{ArrowDown}{ArrowDown}{Escape}');
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it('supports typeahead when closed and open, cycling repeated letters', async () => {
    const user = userEvent.setup();
    renderSelect();
    screen.getByRole('combobox').focus();
    await user.keyboard('b');
    expect(active()).toHaveTextContent('Banana');
    await user.keyboard('b');
    expect(active()).toHaveTextContent('Blueberry');
    await user.keyboard('{Enter}');
    expect(screen.getByRole('combobox')).toHaveTextContent('Blueberry');
  });

  it('treats Space as part of a typeahead query while typing', async () => {
    const user = userEvent.setup();
    const options = [
      { value: 'new-york', label: 'New York' },
      { value: 'new-delhi', label: 'New Delhi' },
      { value: 'newark', label: 'Newark' },
    ];
    renderSelect({ options });
    screen.getByRole('combobox').focus();
    await user.keyboard('new d');
    expect(active()).toHaveTextContent('New Delhi');
    expect(screen.getByRole('listbox')).toBeInTheDocument();
  });

  it('selects with Space and Alt+ArrowUp, and commits on Tab', async () => {
    const user = userEvent.setup();
    render(
      <>
        <Select aria-label="Fruit" options={fruits} />
        <button type="button">Next</button>
      </>,
    );
    const trigger = screen.getByRole('combobox', { name: 'Fruit' });
    trigger.focus();
    await user.keyboard(' ');
    await new Promise((resolve) => setTimeout(resolve, 520));
    await user.keyboard('{ArrowDown} ');
    expect(trigger).toHaveTextContent('Banana');
    await user.keyboard('{ArrowDown}{ArrowDown}{Alt>}{ArrowUp}{/Alt}');
    expect(trigger).toHaveTextContent('Blueberry');
    await user.keyboard('{ArrowDown}{ArrowDown}');
    await user.tab();
    expect(trigger).toHaveTextContent('Date');
    expect(screen.getByRole('button', { name: 'Next' })).toHaveFocus();
  });

  it('closes when clicking outside or toggling the trigger', async () => {
    const user = userEvent.setup();
    render(
      <>
        <Select aria-label="Fruit" options={fruits} />
        <p>Outside</p>
      </>,
    );
    await user.click(screen.getByRole('combobox'));
    await user.click(screen.getByRole('combobox'));
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    await user.click(screen.getByRole('combobox'));
    await user.click(screen.getByText('Outside'));
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  });

  it('highlights options on hover', async () => {
    const user = userEvent.setup();
    renderSelect();
    await user.click(screen.getByRole('combobox'));
    await user.hover(screen.getByRole('option', { name: 'Date' }));
    expect(active()).toHaveTextContent('Date');
    await user.click(screen.getByRole('option', { name: 'Cherry' }));
    expect(screen.getByRole('listbox')).toBeInTheDocument();
  });

  it('renders groups, descriptions, icons and an empty message', async () => {
    const user = userEvent.setup();
    const { rerender } = render(
      <Select
        aria-label="Timezone"
        options={[
          { value: 'lon', label: 'London', group: 'Europe', icon: <span>🇬🇧</span> },
          { value: 'par', label: 'Paris', group: 'Europe' },
          { value: 'nyc', label: 'New York', group: 'Americas', description: 'UTC−5' },
        ]}
        defaultValue="lon"
      />,
    );
    expect(screen.getByRole('combobox')).toHaveTextContent('London');
    await user.click(screen.getByRole('combobox'));
    const groups = screen.getAllByRole('group');
    expect(
      groups.map(
        (group) =>
          group.getAttribute('aria-labelledby') &&
          document.getElementById(group.getAttribute('aria-labelledby')!)?.textContent,
      ),
    ).toEqual(['Europe', 'Americas']);
    expect(within(groups[1]!).getByRole('option')).toHaveTextContent('UTC−5');

    rerender(<Select aria-label="Timezone" options={[]} emptyMessage="Nothing here" defaultOpen />);
    expect(screen.getByRole('status')).toHaveTextContent('Nothing here');
  });

  it('works controlled, with custom rendering and form submission', async () => {
    const user = userEvent.setup();
    function Controlled() {
      const [fruit, setFruit] = useState<string | null>('apple');
      return (
        <form aria-label="Order">
          <Select
            aria-label="Fruit"
            name="fruit"
            options={fruits}
            value={fruit}
            onValueChange={setFruit}
            renderValue={(option) => `Chosen: ${option.label}`}
            renderOption={(option, state) => `${option.label}${state.selected ? ' ✓' : ''}`}
          />
          <button type="button" onClick={() => setFruit(null)}>
            Reset
          </button>
        </form>
      );
    }
    const { container } = render(<Controlled />);
    expect(screen.getByRole('combobox')).toHaveTextContent('Chosen: Apple');
    expect(container.querySelector('input[name="fruit"]')).toHaveValue('apple');
    await user.click(screen.getByRole('combobox'));
    expect(screen.getByRole('option', { name: 'Apple ✓' })).toBeInTheDocument();
    await user.click(screen.getByRole('option', { name: 'Date' }));
    expect(container.querySelector('input[name="fruit"]')).toHaveValue('date');
    await user.click(screen.getByRole('button', { name: 'Reset' }));
    expect(screen.getByRole('combobox')).toHaveTextContent('Select an option');
  });

  it('respects disabled and invalid states from FormField', async () => {
    const user = userEvent.setup();
    render(
      <FormField label="Fruit" error="Choose a fruit" required>
        <Select options={fruits} />
      </FormField>,
    );
    const trigger = screen.getByRole('combobox');
    expect(trigger).toHaveAttribute('aria-invalid', 'true');
    expect(trigger).toHaveAttribute('aria-required', 'true');
    expect(trigger).toHaveAccessibleDescription('Choose a fruit');

    const { getAllByRole } = render(<Select aria-label="Off" options={fruits} disabled />);
    const disabled = getAllByRole('combobox')[1]!;
    expect(disabled).toBeDisabled();
    await user.click(disabled);
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  });

  it('lets consumers cancel opening by preventing the click or keydown', async () => {
    const user = userEvent.setup();
    render(
      <Select
        aria-label="Fruit"
        options={fruits}
        onClick={(event) => event.preventDefault()}
        onKeyDown={(event) => event.preventDefault()}
      />,
    );
    await user.click(screen.getByRole('combobox'));
    await user.keyboard('{ArrowDown}');
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  });

  it('has no axe violations when open', async () => {
    const user = userEvent.setup();
    const { baseElement } = renderSelect({ defaultValue: 'banana' });
    await user.click(screen.getByRole('combobox'));
    await expectNoA11yViolations(baseElement);
  });
});
