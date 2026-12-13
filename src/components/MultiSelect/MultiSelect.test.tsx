import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import type { ListboxOption } from '../../primitives/listbox';
import { expectNoA11yViolations } from '../../test/axe';
import { FormField } from '../FormField';
import { MultiSelect } from './MultiSelect';

const skills: ListboxOption[] = [
  { value: 'css', label: 'CSS' },
  { value: 'html', label: 'HTML' },
  { value: 'js', label: 'JavaScript' },
  { value: 'ts', label: 'TypeScript' },
  { value: 'react', label: 'React' },
  { value: 'cobol', label: 'COBOL', disabled: true },
];

function renderMulti(props: Partial<Parameters<typeof MultiSelect>[0]> = {}) {
  return render(
    <FormField label="Skills">
      <MultiSelect options={skills} {...props} />
    </FormField>,
  );
}

function input() {
  return screen.getByRole('combobox', { name: 'Skills' });
}

function active() {
  const id = input().getAttribute('aria-activedescendant');
  return id ? document.getElementById(id) : null;
}

describe('MultiSelect', () => {
  it('renders a multi-selectable listbox and keeps it open while toggling', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    renderMulti({ onValueChange });
    input().focus();
    await user.keyboard('{ArrowDown}');
    const listbox = screen.getByRole('listbox', { name: 'Skills' });
    expect(listbox).toHaveAttribute('aria-multiselectable', 'true');
    await user.keyboard('{Enter}{ArrowDown}{Enter}');
    expect(onValueChange).toHaveBeenLastCalledWith(['css', 'html']);
    expect(screen.getByRole('option', { name: 'CSS' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('listbox')).toBeInTheDocument();
    expect(screen.getByText('Added HTML. 2 selected.')).toBeInTheDocument();
    expect(input()).toHaveAccessibleDescription('2 selected: CSS, HTML.');
    await user.keyboard('{ArrowUp}{Enter}');
    expect(onValueChange).toHaveBeenLastCalledWith(['html']);
    expect(screen.getByText('Removed CSS. 1 selected.')).toBeInTheDocument();
  });

  it('filters by the typed query, then resets the query after a pick', async () => {
    const user = userEvent.setup();
    renderMulti();
    await user.type(input(), 'script');
    expect(screen.getAllByRole('option').map((option) => option.textContent)).toEqual([
      'JavaScript',
      'TypeScript',
    ]);
    expect(active()).toHaveTextContent('JavaScript');
    await user.keyboard('{ArrowDown}{Enter}');
    expect(input()).toHaveValue('');
    expect(screen.getAllByRole('option')).toHaveLength(6);
    expect(active()).toHaveTextContent('TypeScript');
    await user.type(input(), 'zzz');
    expect(screen.getByText('No matches')).toBeInTheDocument();
  });

  it('removes chips with their buttons and the last chip with Backspace', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    renderMulti({ defaultValue: ['css', 'ts', 'react'], onValueChange });
    await user.click(screen.getByRole('button', { name: 'Remove TypeScript' }));
    expect(onValueChange).toHaveBeenLastCalledWith(['css', 'react']);
    expect(input()).toHaveFocus();
    await user.keyboard('{Backspace}');
    expect(onValueChange).toHaveBeenLastCalledWith(['css']);
    await user.type(input(), 'h{Backspace}');
    expect(onValueChange).toHaveBeenLastCalledWith(['css']);
    await user.click(screen.getByRole('button', { name: 'Remove all' }));
    expect(onValueChange).toHaveBeenLastCalledWith([]);
    expect(screen.getByText('All selections removed.')).toBeInTheDocument();
    await user.keyboard('{Backspace}');
    expect(onValueChange).toHaveBeenCalledTimes(3);
  });

  it('limits the number of selections', async () => {
    const user = userEvent.setup();
    renderMulti({ maxSelected: 2, defaultValue: ['css', 'html'] });
    input().focus();
    await user.keyboard('{ArrowDown}');
    expect(screen.getByRole('option', { name: 'React' })).toHaveAttribute('aria-disabled', 'true');
    expect(screen.getByRole('option', { name: 'CSS' })).not.toHaveAttribute('aria-disabled');
    expect(screen.getByText(/2 of 2 selected: remove one/)).toBeInTheDocument();
  });

  it('collapses extra chips and submits every value', () => {
    const { container } = renderMulti({
      defaultValue: ['css', 'html', 'js', 'ts'],
      maxVisibleChips: 2,
      name: 'skills',
    });
    expect(screen.getAllByRole('button', { name: /^Remove (?!all)/ })).toHaveLength(2);
    expect(screen.getByText('+2 more')).toBeInTheDocument();
    const hidden = Array.from(container.querySelectorAll<HTMLInputElement>('input[name="skills"]'));
    expect(hidden.map((element) => element.value)).toEqual(['css', 'html', 'js', 'ts']);
  });

  it('opens and closes from the field with the pointer, and on outside press', async () => {
    const user = userEvent.setup();
    const { container } = render(
      <>
        <MultiSelect aria-label="Skills" options={skills} />
        <p>Outside</p>
      </>,
    );
    const wrapper = container.querySelector('[class~="wrapper"]')!;
    await user.click(wrapper);
    expect(input()).toHaveFocus();
    expect(screen.getByRole('listbox')).toBeInTheDocument();
    await user.click(screen.getByRole('option', { name: 'React' }));
    expect(screen.getByRole('option', { name: 'React' })).toHaveAttribute('aria-selected', 'true');
    await user.click(wrapper);
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    await user.click(wrapper);
    await user.click(screen.getByText('Outside'));
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  });

  it('handles Escape, ArrowUp and Tab', async () => {
    const user = userEvent.setup();
    renderMulti();
    await user.type(input(), 'ty');
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    expect(input()).toHaveValue('ty');
    await user.keyboard('{Escape}');
    expect(input()).toHaveValue('');
    await user.keyboard('{ArrowUp}');
    expect(active()).toHaveTextContent('React');
    await user.tab();
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  });

  it('cannot be changed when disabled', async () => {
    const user = userEvent.setup();
    renderMulti({ disabled: true, defaultValue: ['css'] });
    expect(input()).toBeDisabled();
    expect(screen.queryByRole('button', { name: 'Remove CSS' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Remove all' })).not.toBeInTheDocument();
    await user.click(screen.getByText('CSS'));
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  });

  it('has no axe violations while open with selections', async () => {
    const user = userEvent.setup();
    const { baseElement } = renderMulti({ defaultValue: ['js'], maxSelected: 3 });
    input().focus();
    await user.keyboard('{ArrowDown}');
    await expectNoA11yViolations(baseElement);
  });
});
