import { Fragment, useEffect, type CSSProperties, type ReactNode, type Ref } from 'react';
import { CheckIcon } from '../../icons';
import shared from '../../styles/shared.module.css';
import { cx } from '../../utils/cx';
import { Portal } from '../Portal';
import { splitMatch, type ListboxOption } from './listNavigation';
import styles from './listbox.module.css';

export interface OptionRenderState {
  selected: boolean;
  active: boolean;
  disabled: boolean;
}

export interface ListboxPopupProps {
  /** Id of the `role="listbox"` element; option ids derive from it. */
  id: string;
  options: readonly ListboxOption[];
  activeIndex: number;
  isSelected: (option: ListboxOption) => boolean;
  multiple?: boolean;
  onActiveIndexChange: (index: number) => void;
  onSelectIndex: (index: number) => void;
  'aria-label'?: string | undefined;
  'aria-labelledby'?: string | undefined;
  /** Text to highlight inside option labels (the current query). */
  highlight?: string | undefined;
  /** Shown when there are no options and nothing is loading. */
  emptyMessage?: ReactNode;
  loading?: boolean | undefined;
  loadingMessage?: ReactNode;
  renderOption?: ((option: ListboxOption, state: OptionRenderState) => ReactNode) | undefined;
  /** Content under the list, such as a "create" action. */
  footer?: ReactNode;
  popupRef: Ref<HTMLDivElement>;
  style: CSSProperties;
  state: 'open' | 'closed';
  className?: string | undefined;
}

export function getOptionId(listboxId: string, index: number): string {
  return `${listboxId}-option-${String(index)}`;
}

function Highlighted({ text, query }: { text: string; query: string | undefined }) {
  const parts = query ? splitMatch(text, query) : null;
  if (!parts) return <>{text}</>;
  return (
    <>
      {parts[0]}
      <mark className={styles.match}>{parts[1]}</mark>
      {parts[2]}
    </>
  );
}

/**
 * The popup half of a select or combobox: a positioned surface containing a
 * `role="listbox"`. Focus never moves here; the trigger points at the active
 * option with `aria-activedescendant`.
 */
export function ListboxPopup({
  id,
  options,
  activeIndex,
  isSelected,
  multiple = false,
  onActiveIndexChange,
  onSelectIndex,
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledBy,
  highlight,
  emptyMessage = 'No options',
  loading = false,
  loadingMessage = 'Loading…',
  renderOption,
  footer,
  popupRef,
  style,
  state,
  className,
}: ListboxPopupProps) {
  useEffect(() => {
    if (activeIndex < 0) return;
    document.getElementById(getOptionId(id, activeIndex))?.scrollIntoView({ block: 'nearest' });
  }, [activeIndex, id]);

  function renderItem(option: ListboxOption, index: number) {
    const selected = isSelected(option);
    const active = index === activeIndex;
    const disabled = Boolean(option.disabled);
    return (
      // Keyboard selection happens on the combobox through aria-activedescendant.
      // eslint-disable-next-line jsx-a11y/click-events-have-key-events
      <li
        key={option.value}
        id={getOptionId(id, index)}
        role="option"
        aria-selected={selected}
        aria-disabled={disabled || undefined}
        className={cx(shared.option, styles.option)}
        data-active={active || undefined}
        data-multiple={multiple || undefined}
        // Keep focus on the trigger or input while choosing with a pointer.
        onMouseDown={(event) => {
          event.preventDefault();
        }}
        onMouseMove={() => {
          if (!active && !disabled) onActiveIndexChange(index);
        }}
        onClick={() => {
          if (!disabled) onSelectIndex(index);
        }}
      >
        {multiple && (
          <span className={styles.checkbox} aria-hidden="true">
            {selected && <CheckIcon />}
          </span>
        )}
        {renderOption ? (
          renderOption(option, { selected, active, disabled })
        ) : (
          <>
            {option.icon && (
              <span className={styles.icon} aria-hidden="true">
                {option.icon}
              </span>
            )}
            <span className={styles.text}>
              <span className={styles.label}>
                <Highlighted text={option.label} query={highlight} />
              </span>
              {option.description && (
                <span className={styles.description}>{option.description}</span>
              )}
            </span>
          </>
        )}
        {!multiple && (
          <span className={styles.check} aria-hidden="true">
            {selected && <CheckIcon />}
          </span>
        )}
      </li>
    );
  }

  // Consecutive options sharing a `group` are wrapped in a labelled group.
  const sections: {
    group: string | undefined;
    items: { option: ListboxOption; index: number }[];
  }[] = [];
  options.forEach((option, index) => {
    const last = sections[sections.length - 1];
    if (last && last.group === option.group) last.items.push({ option, index });
    else sections.push({ group: option.group, items: [{ option, index }] });
  });

  const showStatus = loading || options.length === 0;

  return (
    <Portal>
      <div
        ref={popupRef}
        style={style}
        className={cx(shared.floatingSurface, styles.popup, className)}
        data-state={state}
      >
        <ul
          id={id}
          role="listbox"
          aria-label={ariaLabel}
          aria-labelledby={ariaLabel ? undefined : ariaLabelledBy}
          aria-multiselectable={multiple || undefined}
          aria-busy={loading || undefined}
          className={styles.listbox}
          hidden={options.length === 0}
        >
          {sections.map((section, sectionIndex) =>
            section.group === undefined ? (
              <Fragment key={`section-${String(sectionIndex)}`}>
                {section.items.map(({ option, index }) => renderItem(option, index))}
              </Fragment>
            ) : (
              <li
                key={`section-${String(sectionIndex)}`}
                role="presentation"
                className={styles.section}
              >
                <div
                  role="presentation"
                  id={`${id}-group-${String(sectionIndex)}`}
                  className={styles.groupLabel}
                >
                  {section.group}
                </div>
                <ul
                  role="group"
                  aria-labelledby={`${id}-group-${String(sectionIndex)}`}
                  className={styles.group}
                >
                  {section.items.map(({ option, index }) => renderItem(option, index))}
                </ul>
              </li>
            ),
          )}
        </ul>
        {showStatus && (
          <div className={styles.status} role="status">
            {loading ? loadingMessage : emptyMessage}
          </div>
        )}
        {footer && <div className={styles.footer}>{footer}</div>}
      </div>
    </Portal>
  );
}
