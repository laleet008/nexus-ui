import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import type { ListboxOption } from '../../primitives/listbox';
import { expectNoA11yViolations } from '../../test/axe';
import { FormField } from '../FormField';
import { Combobox } from './Combobox';

const cities: ListboxOption[] = [
  { value: 'ams', label: 'Amsterdam' },
  { value: 'ath', label: 'Athens' },
  { value: 'bcn', label: 'Barcelona', keywords: ['BCN'] },
  { value: 'ber', label: 'Berlin' },
  { value: 'bru', label: 'Brussels', disabled: true },
  { value: 'zrh', label: 'Zürich' },
];

function renderCombobox(props: Partial<Parameters<typeof Combobox>[0]> = {}) {
  return render(
    <FormField label="City">
      <Combobox options={cities} {...props} />
    </FormField>,
  );
}

function input() {
  return screen.getByRole('combobox', { name: 'City' });
}

function active() {
  const id = input().getAttribute('aria-activedescendant');
  return id ? document.getElementById(id) : null;
}

describe('Combobox', () => {
  it('filters options as the user types and highlights the first match', async () => {
    const user = userEvent.setup();
    renderCombobox();
    await user.type(input(), 'b');
    const listbox = screen.getByRole('listbox', { name: 'City' });
    expect(
      within(listbox)
        .getAllByRole('option')
        .map((option) => option.textContent),
    ).toEqual(['Barcelona', 'Berlin', 'Brussels']);
    expect(input()).toHaveAttribute('aria-expanded', 'true');
    expect(input()).toHaveAttribute('aria-autocomplete', 'list');
    expect(active()).toHaveTextContent('Barcelona');
    expect(listbox.querySelector('mark')).toHaveTextContent('B');
    await user.keyboard('{Enter}');
    expect(input()).toHaveValue('Barcelona');
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  });

  it('matches accents, keywords and announces the result count', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    renderCombobox();
    await user.type(input(), 'zur');
    expect(screen.getAllByRole('option')).toHaveLength(1);
    act(() => {
      vi.advanceTimersByTime(450);
    });
    expect(screen.getByText('1 result available.')).toBeInTheDocument();
    await user.clear(input());
    await user.type(input(), 'bcn');
    expect(screen.getByRole('option')).toHaveTextContent('Barcelona');
    await user.type(input(), 'xyz');
    expect(screen.getByText('No matches')).toBeInTheDocument();
    act(() => {
      vi.advanceTimersByTime(450);
    });
    expect(screen.getByText('No results.')).toBeInTheDocument();
    vi.useRealTimers();
  });

  it('navigates with arrows, skipping disabled options', async () => {
    const user = userEvent.setup();
    renderCombobox();
    input().focus();
    await user.keyboard('{ArrowDown}');
    expect(active()).toHaveTextContent('Amsterdam');
    await user.keyboard('{ArrowDown}{ArrowDown}{ArrowDown}{ArrowDown}');
    expect(active()).toHaveTextContent('Zürich');
    await user.keyboard('{PageUp}');
    expect(active()).toHaveTextContent('Amsterdam');
    await user.keyboard('{Escape}{ArrowUp}');
    expect(active()).toHaveTextContent('Zürich');
    await user.keyboard('{Alt>}{ArrowUp}{/Alt}');
    expect(input()).toHaveValue('Zürich');
  });

  it('opens on the selected option and shows all options until the user types', async () => {
    const user = userEvent.setup();
    renderCombobox({ defaultValue: 'ber' });
    expect(input()).toHaveValue('Berlin');
    input().focus();
    await user.keyboard('{ArrowDown}');
    expect(screen.getAllByRole('option')).toHaveLength(6);
    expect(active()).toHaveTextContent('Berlin');
    expect(screen.getByRole('option', { name: 'Berlin' })).toHaveAttribute('aria-selected', 'true');
    await user.keyboard('{Alt>}{ArrowDown}{/Alt}');
    expect(screen.getByRole('listbox')).toBeInTheDocument();
  });

  it('opens without highlighting when Alt+ArrowDown is pressed', async () => {
    const user = userEvent.setup();
    renderCombobox();
    input().focus();
    await user.keyboard('{Alt>}{ArrowDown}{/Alt}');
    expect(screen.getByRole('listbox')).toBeInTheDocument();
    expect(active()).toBeNull();
  });

  it('Escape closes and restores the text, then clears on a second press', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    renderCombobox({ defaultValue: 'ath', onValueChange });
    await user.clear(input());
    await user.type(input(), 'Ber');
    await user.keyboard('{Escape}');
    expect(input()).toHaveValue('Athens');
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    await user.keyboard('{Escape}');
    expect(input()).toHaveValue('');
    expect(onValueChange).toHaveBeenLastCalledWith(null);
  });

  it('reverts unknown text on blur but accepts an exact label match', async () => {
    const user = userEvent.setup();
    render(
      <>
        <FormField label="City">
          <Combobox options={cities} defaultValue="ams" />
        </FormField>
        <button type="button">Next</button>
      </>,
    );
    await user.clear(input());
    await user.type(input(), 'Nowhere');
    await user.tab();
    expect(input()).toHaveValue('Amsterdam');
    await user.clear(input());
    await user.type(input(), 'athens');
    await user.click(screen.getByRole('button', { name: 'Next' }));
    expect(input()).toHaveValue('Athens');
    await user.clear(input());
    await user.click(screen.getByRole('button', { name: 'Next' }));
    expect(input()).toHaveValue('');
  });

  it('keeps custom values when allowed', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    renderCombobox({ allowCustomValue: true, onValueChange });
    await user.type(input(), 'Lisbon{Enter}');
    expect(onValueChange).toHaveBeenLastCalledWith('Lisbon');
    expect(input()).toHaveValue('Lisbon');
    await user.clear(input());
    await user.type(input(), 'Porto');
    await user.keyboard('{Escape}');
    await user.type(input(), '{Enter}');
    expect(onValueChange).toHaveBeenLastCalledWith('Lisbon');
  });

  it('commits custom text when Enter is pressed with no highlighted option', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    renderCombobox({ allowCustomValue: true, onValueChange });
    await user.type(input(), 'Oslo');
    expect(active()).toBeNull();
    await user.keyboard('{Enter}');
    expect(onValueChange).toHaveBeenLastCalledWith('Oslo');
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  });

  it('selects with the pointer and clears with the clear button', async () => {
    const user = userEvent.setup();
    renderCombobox();
    await user.click(screen.getByRole('button', { name: 'Show options' }));
    expect(input()).toHaveFocus();
    await user.click(screen.getByRole('option', { name: 'Athens' }));
    expect(input()).toHaveValue('Athens');
    await user.click(screen.getByRole('button', { name: 'Clear' }));
    expect(input()).toHaveValue('');
    expect(input()).toHaveFocus();
    await user.click(screen.getByRole('button', { name: 'Show options' }));
    await user.click(screen.getByRole('button', { name: 'Show options' }));
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  });

  it('closes on an outside press, reverting the query', async () => {
    const user = userEvent.setup();
    render(
      <>
        <Combobox aria-label="City" options={cities} defaultValue="ber" />
        <p>Elsewhere</p>
      </>,
    );
    await user.clear(input());
    await user.type(input(), 'am');
    await user.pointer({ keys: '[MouseLeft]', target: screen.getByText('Elsewhere') });
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    expect(input()).toHaveValue('Berlin');
  });

  it('supports server-side results with filter={null} and a loading state', async () => {
    const user = userEvent.setup();
    const onInputValueChange = vi.fn();
    const { rerender } = renderCombobox({
      filter: null,
      loading: true,
      onInputValueChange,
      options: [],
    });
    await user.type(input(), 'q');
    expect(onInputValueChange).toHaveBeenLastCalledWith('q');
    expect(input()).toHaveAttribute('aria-busy', 'true');
    expect(screen.getByText('Loading…')).toBeInTheDocument();
    rerender(
      <FormField label="City">
        <Combobox
          options={[
            { value: 'q1', label: 'Quito' },
            { value: 'q2', label: 'Lagos' },
          ]}
          filter={null}
        />
      </FormField>,
    );
    expect(screen.getAllByRole('option')).toHaveLength(2);
  });

  it('opens on focus when asked and syncs text with an external value', async () => {
    const user = userEvent.setup();
    function Controlled() {
      const [city, setCity] = useState<string | null>(null);
      return (
        <>
          <Combobox
            aria-label="City"
            options={cities}
            value={city}
            onValueChange={setCity}
            openOnFocus
          />
          <button type="button" onClick={() => setCity('zrh')}>
            Pick Zürich
          </button>
        </>
      );
    }
    render(<Controlled />);
    await user.click(screen.getByRole('button', { name: 'Pick Zürich' }));
    expect(input()).toHaveValue('Zürich');
    await user.click(input());
    expect(screen.getByRole('listbox')).toBeInTheDocument();
  });

  it('does nothing when disabled or read-only', async () => {
    const user = userEvent.setup();
    const { rerender } = renderCombobox({ disabled: true });
    expect(input()).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Show options' })).toBeDisabled();
    rerender(
      <FormField label="City">
        <Combobox options={cities} readOnly defaultValue="ams" />
      </FormField>,
    );
    input().focus();
    await user.keyboard('{ArrowDown}');
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Clear' })).not.toBeInTheDocument();
  });

  it('has no axe violations while open', async () => {
    const user = userEvent.setup();
    const { baseElement } = renderCombobox();
    await user.type(input(), 'a');
    await expectNoA11yViolations(baseElement);
  });
});
