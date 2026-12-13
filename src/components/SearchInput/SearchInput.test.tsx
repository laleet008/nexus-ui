import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef, type KeyboardEvent } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { expectNoA11yViolations } from '../../test/axe';
import { SearchInput } from './SearchInput';

describe('SearchInput', () => {
  it('renders a searchbox and searches on Enter', async () => {
    const user = userEvent.setup();
    const onSearch = vi.fn();
    const ref = createRef<HTMLInputElement>();
    render(<SearchInput ref={ref} aria-label="Search orders" onSearch={onSearch} />);
    const box = screen.getByRole('searchbox', { name: 'Search orders' });
    expect(ref.current).toBe(box);
    expect(box).toHaveAttribute('enterkeyhint', 'search');
    await user.type(box, 'refund{Enter}');
    expect(onSearch).toHaveBeenCalledWith('refund');
  });

  it('clears with the button and with Escape', async () => {
    const user = userEvent.setup();
    const onClear = vi.fn();
    const onValueChange = vi.fn();
    render(
      <SearchInput
        aria-label="Find"
        defaultValue="abc"
        onClear={onClear}
        onValueChange={onValueChange}
      />,
    );
    const box = screen.getByRole('searchbox');
    await user.click(screen.getByRole('button', { name: 'Clear search' }));
    expect(box).toHaveValue('');
    expect(box).toHaveFocus();
    expect(onClear).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('button', { name: 'Clear search' })).not.toBeInTheDocument();
    await user.type(box, 'x');
    await user.keyboard('{Escape}');
    expect(box).toHaveValue('');
    expect(onClear).toHaveBeenCalledTimes(2);
    expect(onValueChange).toHaveBeenLastCalledWith('');
  });

  it('lets Escape bubble when the field is already empty', () => {
    const outer = vi.fn();
    render(
      // eslint-disable-next-line jsx-a11y/no-static-element-interactions -- test listener only
      <div onKeyDown={outer}>
        <SearchInput aria-label="Find" />
      </div>,
    );
    fireEvent.keyDown(screen.getByRole('searchbox'), { key: 'Escape' });
    expect(outer).toHaveBeenCalled();
  });

  it('debounces search-as-you-type and cancels on Enter', () => {
    vi.useFakeTimers();
    const onSearch = vi.fn();
    render(<SearchInput aria-label="Live" debounce={300} onSearch={onSearch} />);
    const box = screen.getByRole('searchbox');
    fireEvent.change(box, { target: { value: 'a' } });
    fireEvent.change(box, { target: { value: 'ab' } });
    act(() => {
      vi.advanceTimersByTime(299);
    });
    expect(onSearch).not.toHaveBeenCalled();
    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(onSearch).toHaveBeenCalledTimes(1);
    expect(onSearch).toHaveBeenCalledWith('ab');
    fireEvent.change(box, { target: { value: 'abc' } });
    fireEvent.keyDown(box, { key: 'Enter' });
    act(() => {
      vi.advanceTimersByTime(500);
    });
    expect(onSearch).toHaveBeenCalledTimes(2);
    fireEvent.click(screen.getByRole('button', { name: 'Clear search' }));
    expect(onSearch).toHaveBeenLastCalledWith('');
    vi.useRealTimers();
  });

  it('focuses from a global shortcut unless the user is typing elsewhere', async () => {
    const user = userEvent.setup();
    render(
      <>
        <input aria-label="Other" />
        <SearchInput aria-label="Docs" shortcut="/" />
      </>,
    );
    const box = screen.getByRole('searchbox', { name: 'Docs' });
    expect(box).toHaveAttribute('aria-keyshortcuts', '/');
    expect(screen.getByText('/')).toBeInTheDocument();
    await user.click(screen.getByRole('textbox', { name: 'Other' }));
    await user.keyboard('/');
    expect(screen.getByRole('textbox', { name: 'Other' })).toHaveValue('/');
    act(() => screen.getByRole('textbox', { name: 'Other' }).blur());
    fireEvent.keyDown(document.body, { key: '/', ctrlKey: true });
    expect(box).not.toHaveFocus();
    fireEvent.keyDown(document.body, { key: '/' });
    expect(box).toHaveFocus();
    expect(screen.queryByText('/')).not.toBeInTheDocument();
  });

  it('shows a spinner while loading and hides clear when disabled', () => {
    const { rerender } = render(<SearchInput aria-label="S" loading defaultValue="q" />);
    expect(screen.getByRole('status')).toHaveTextContent('Searching');
    rerender(<SearchInput aria-label="S" disabled defaultValue="q" />);
    expect(screen.queryByRole('button', { name: 'Clear search' })).not.toBeInTheDocument();
  });

  it('respects consumer handlers', () => {
    const onKeyDown = vi.fn((event: KeyboardEvent) => event.preventDefault());
    const onSearch = vi.fn();
    const onFocus = vi.fn();
    const onBlur = vi.fn();
    const onChange = vi.fn();
    render(
      <SearchInput
        aria-label="S"
        onKeyDown={onKeyDown}
        onSearch={onSearch}
        onFocus={onFocus}
        onBlur={onBlur}
        onChange={onChange}
      />,
    );
    const box = screen.getByRole('searchbox');
    fireEvent.focus(box);
    fireEvent.change(box, { target: { value: 'x' } });
    fireEvent.keyDown(box, { key: 'Enter' });
    fireEvent.blur(box);
    expect(onSearch).not.toHaveBeenCalled();
    expect(onFocus).toHaveBeenCalled();
    expect(onBlur).toHaveBeenCalled();
    expect(onChange).toHaveBeenCalled();
  });

  it('has no axe violations', async () => {
    const { container } = render(
      <search>
        <SearchInput aria-label="Search the docs" defaultValue="tokens" shortcut="/" loading />
      </search>,
    );
    await expectNoA11yViolations(container);
  });
});
