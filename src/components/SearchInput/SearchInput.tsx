import {
  useEffect,
  useEffectEvent,
  useRef,
  useState,
  type ChangeEvent,
  type KeyboardEvent,
} from 'react';
import { useControllableState } from '../../hooks/useControllableState';
import { CloseIcon, SearchIcon } from '../../icons';
import { useMergedRefs } from '../../utils/refs';
import { Input, type InputProps } from '../Input';
import { Kbd } from '../Kbd';
import { Spinner } from '../Spinner';
import styles from './SearchInput.module.css';

export interface SearchInputProps extends Omit<
  InputProps,
  'type' | 'value' | 'defaultValue' | 'startAdornment' | 'endAdornment'
> {
  value?: string;
  defaultValue?: string;
  /** Called on every keystroke. */
  onValueChange?: (value: string) => void;
  /** Called on Enter, and after `debounce` ms of inactivity when set. */
  onSearch?: (value: string) => void;
  /** Search as the user types, after this many milliseconds. */
  debounce?: number;
  /** Called after the clear button or Escape empties the field. */
  onClear?: () => void;
  /** Show a spinner while results load. */
  loading?: boolean;
  /** A single key that focuses the field from anywhere on the page, e.g. "/". */
  shortcut?: string;
  clearLabel?: string;
}

function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName);
}

/**
 * A search field with a clear button, Escape to clear, optional
 * search-as-you-type debounce and a global focus shortcut.
 */
export function SearchInput({
  value,
  defaultValue = '',
  onValueChange,
  onSearch,
  debounce,
  onClear,
  loading = false,
  shortcut,
  clearLabel = 'Clear search',
  placeholder = 'Search',
  disabled,
  readOnly,
  onKeyDown,
  onChange,
  onFocus,
  onBlur,
  ref,
  ...props
}: SearchInputProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const mergedRef = useMergedRefs(inputRef, ref);
  const [text, setText] = useControllableState({ value, defaultValue, onChange: onValueChange });
  const [focused, setFocused] = useState(false);
  const pendingSearch = useRef<string | null>(null);
  const runSearch = useEffectEvent((query: string) => onSearch?.(query));

  useEffect(() => {
    if (debounce === undefined || pendingSearch.current === null) return;
    const timer = setTimeout(() => {
      // Enter or clear may have handled the query in the meantime.
      const query = pendingSearch.current;
      if (query === null) return;
      pendingSearch.current = null;
      runSearch(query);
    }, debounce);
    return () => clearTimeout(timer);
  }, [debounce, text]);

  useEffect(() => {
    if (!shortcut) return;
    function handleKeyDown(event: globalThis.KeyboardEvent) {
      if (event.key !== shortcut || event.defaultPrevented || isTypingTarget(event.target)) return;
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      event.preventDefault();
      inputRef.current?.focus();
    }
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [shortcut]);

  function clear() {
    pendingSearch.current = null;
    setText('');
    onClear?.();
    if (debounce !== undefined) onSearch?.('');
    inputRef.current?.focus();
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    onKeyDown?.(event);
    if (event.defaultPrevented) return;
    if (event.key === 'Enter') {
      event.preventDefault();
      pendingSearch.current = null;
      onSearch?.(text);
    } else if (event.key === 'Escape' && text !== '') {
      event.preventDefault();
      event.stopPropagation();
      clear();
    }
  }

  const showClear = text !== '' && !disabled && !readOnly;
  const showShortcut = Boolean(shortcut) && !focused && text === '';

  return (
    <Input
      {...props}
      ref={mergedRef}
      type="search"
      value={text}
      placeholder={placeholder}
      disabled={disabled}
      readOnly={readOnly}
      enterKeyHint="search"
      aria-keyshortcuts={shortcut}
      onChange={(event: ChangeEvent<HTMLInputElement>) => {
        onChange?.(event);
        pendingSearch.current = event.target.value;
        setText(event.target.value);
      }}
      onKeyDown={handleKeyDown}
      onFocus={(event) => {
        onFocus?.(event);
        setFocused(true);
      }}
      onBlur={(event) => {
        onBlur?.(event);
        setFocused(false);
      }}
      startAdornment={<SearchIcon />}
      endAdornment={
        loading || showClear || showShortcut ? (
          <span className={styles.end}>
            {loading && <Spinner size="sm" label="Searching" />}
            {showClear && (
              <button
                type="button"
                className={styles.clear}
                aria-label={clearLabel}
                title={clearLabel}
                onClick={clear}
              >
                <CloseIcon />
              </button>
            )}
            {showShortcut && shortcut && <Kbd size="sm">{shortcut}</Kbd>}
          </span>
        ) : undefined
      }
    />
  );
}
