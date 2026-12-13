import {
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  type ButtonHTMLAttributes,
  type HTMLAttributes,
  type KeyboardEvent,
  type ReactNode,
  type Ref,
} from 'react';
import { useControllableState } from '../../hooks/useControllableState';
import { useRovingFocus } from '../../hooks/useRovingFocus';
import { ChevronDownIcon } from '../../icons';
import { createStrictContext } from '../../utils/context';
import { cx } from '../../utils/cx';
import { useMergedRefs } from '../../utils/refs';
import styles from './Accordion.module.css';

export type AccordionVariant = 'bordered' | 'separated' | 'plain';
export type AccordionSize = 'sm' | 'md' | 'lg';
type HeadingLevel = 2 | 3 | 4 | 5 | 6;

interface AccordionContextValue {
  isOpen: (value: string) => boolean;
  toggle: (value: string) => void;
  /** True when closing this item is not allowed (single, not collapsible). */
  isLocked: (value: string) => boolean;
  headingLevel: HeadingLevel;
  size: AccordionSize;
}

const [AccordionContext, useAccordionContext] =
  createStrictContext<AccordionContextValue>('Accordion');

interface AccordionItemContextValue {
  value: string;
  open: boolean;
  disabled: boolean;
  triggerId: string;
  contentId: string;
}

const [AccordionItemContext, useAccordionItemContext] =
  createStrictContext<AccordionItemContextValue>('AccordionItem');

export interface AccordionProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  'defaultValue' | 'onChange'
> {
  /** Values of the open items. */
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
  /** Let several items be open at once. */
  multiple?: boolean;
  /** With `multiple` off, allow closing the open item so none is open. */
  collapsible?: boolean;
  /** Level of the heading that wraps each trigger, to fit the page outline. */
  headingLevel?: HeadingLevel;
  variant?: AccordionVariant;
  size?: AccordionSize;
  ref?: Ref<HTMLDivElement>;
  children: ReactNode;
}

const EMPTY: string[] = [];

/**
 * A stack of headings that each show or hide a section, following the
 * WAI-ARIA accordion pattern. Collapsed content is still found by the
 * browser's find-in-page, which opens the matching section.
 */
export function Accordion({
  value: valueProp,
  defaultValue = EMPTY,
  onValueChange,
  multiple = false,
  collapsible = true,
  headingLevel = 3,
  variant = 'bordered',
  size = 'md',
  className,
  onKeyDown,
  children,
  ...props
}: AccordionProps) {
  const [value, setValue] = useControllableState({
    value: valueProp,
    defaultValue,
    onChange: onValueChange,
  });

  const context = useMemo<AccordionContextValue>(
    () => ({
      isOpen: (item) => value.includes(item),
      toggle: (item) => {
        if (value.includes(item)) {
          if (!multiple && !collapsible) return;
          setValue(value.filter((open) => open !== item));
        } else {
          setValue(multiple ? [...value, item] : [item]);
        }
      },
      isLocked: (item) => !multiple && !collapsible && value.includes(item),
      headingLevel,
      size,
    }),
    [value, setValue, multiple, collapsible, headingLevel, size],
  );

  const handleRoving = useRovingFocus({
    orientation: 'vertical',
    itemSelector: '[data-accordion-trigger]',
  });

  return (
    <AccordionContext.Provider value={context}>
      {/* Arrow keys between headers are delegated from the root. */}
      {/* eslint-disable-next-line jsx-a11y/no-static-element-interactions */}
      <div
        {...props}
        className={cx(styles.accordion, className)}
        data-variant={variant}
        data-size={size}
        onKeyDown={(event: KeyboardEvent<HTMLDivElement>) => {
          onKeyDown?.(event);
          // Arrow keys only move between headers, never out of content such as inputs.
          const target = event.target as HTMLElement;
          if (!event.defaultPrevented && target.matches('[data-accordion-trigger]')) {
            handleRoving(event);
          }
        }}
      >
        {children}
      </div>
    </AccordionContext.Provider>
  );
}

export interface AccordionItemProps extends HTMLAttributes<HTMLDivElement> {
  value: string;
  disabled?: boolean;
  ref?: Ref<HTMLDivElement>;
  children: ReactNode;
}

/** One heading and its section. */
export function AccordionItem({
  value,
  disabled = false,
  className,
  children,
  ...props
}: AccordionItemProps) {
  const accordion = useAccordionContext();
  const baseId = useId();
  const open = accordion.isOpen(value);
  const item = useMemo(
    () => ({
      value,
      open,
      disabled,
      triggerId: `${baseId}-trigger`,
      contentId: `${baseId}-content`,
    }),
    [value, open, disabled, baseId],
  );
  return (
    <AccordionItemContext.Provider value={item}>
      <div
        {...props}
        className={cx(styles.item, className)}
        data-state={open ? 'open' : 'closed'}
        data-disabled={disabled || undefined}
      >
        {children}
      </div>
    </AccordionItemContext.Provider>
  );
}

export interface AccordionTriggerProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Icon before the title. */
  icon?: ReactNode;
  /** Secondary line under the title; part of the button's name. */
  description?: ReactNode;
  /** Content at the end, before the chevron, such as a status Badge. */
  meta?: ReactNode;
  ref?: Ref<HTMLButtonElement>;
  children: ReactNode;
}

/** The heading button that opens and closes its item. */
export function AccordionTrigger({
  icon,
  description,
  meta,
  className,
  onClick,
  children,
  ...props
}: AccordionTriggerProps) {
  const accordion = useAccordionContext();
  const item = useAccordionItemContext();
  const Heading = `h${String(accordion.headingLevel)}` as 'h3';
  const locked = accordion.isLocked(item.value);
  return (
    <Heading className={styles.heading}>
      <button
        {...props}
        type="button"
        id={item.triggerId}
        aria-expanded={item.open}
        aria-controls={item.contentId}
        // A locked open item says so, rather than looking broken when pressed.
        aria-disabled={item.disabled || locked || undefined}
        data-accordion-trigger=""
        data-locked={locked || undefined}
        className={cx(styles.trigger, className)}
        onClick={(event) => {
          onClick?.(event);
          if (!event.defaultPrevented && !item.disabled) accordion.toggle(item.value);
        }}
      >
        {icon && (
          <span className={styles.icon} aria-hidden="true">
            {icon}
          </span>
        )}
        <span className={styles.titles}>
          <span className={styles.title}>{children}</span>
          {description && (
            <>
              {' '}
              <span className={styles.description}>{description}</span>
            </>
          )}
        </span>
        {meta !== undefined && (
          <>
            {' '}
            <span className={styles.meta}>{meta}</span>
          </>
        )}
        <ChevronDownIcon className={styles.chevron} aria-hidden="true" />
      </button>
    </Heading>
  );
}

export interface AccordionContentProps extends HTMLAttributes<HTMLDivElement> {
  ref?: Ref<HTMLDivElement>;
  children: ReactNode;
}

/** The section shown while its item is open. */
export function AccordionContent({ className, ref, children, ...props }: AccordionContentProps) {
  const accordion = useAccordionContext();
  const item = useAccordionItemContext();
  const contentRef = useRef<HTMLDivElement>(null);
  const mergedRef = useMergedRefs(contentRef, ref);
  const { toggle } = accordion;
  const { value, open } = item;

  // `hidden="until-found"` keeps closed content searchable with find-in-page;
  // React only models the boolean form, so the attribute is set directly.
  useLayoutEffect(() => {
    const element = contentRef.current;
    if (!element) return;
    if (open) element.removeAttribute('hidden');
    else element.setAttribute('hidden', 'until-found');
    if (open) return;
    const handleBeforeMatch = () => {
      toggle(value);
    };
    element.addEventListener('beforematch', handleBeforeMatch);
    return () => {
      element.removeEventListener('beforematch', handleBeforeMatch);
    };
  }, [open, toggle, value]);

  return (
    <div
      {...props}
      ref={mergedRef}
      id={item.contentId}
      role="region"
      aria-labelledby={item.triggerId}
      className={cx(styles.content, className)}
      data-state={open ? 'open' : 'closed'}
    >
      <div className={styles.inner}>{children}</div>
    </div>
  );
}
