import {
  Children,
  isValidElement,
  useLayoutEffect,
  useRef,
  useState,
  type ElementType,
  type HTMLAttributes,
  type ReactElement,
  type ReactNode,
  type Ref,
} from 'react';
import { ChevronRightIcon } from '../../icons';
import { cx } from '../../utils/cx';
import { focusElement } from '../../utils/dom';
import type { PolymorphicProps } from '../../utils/polymorphic';
import styles from './Breadcrumbs.module.css';

export type BreadcrumbsSize = 'sm' | 'md';

export interface BreadcrumbsProps extends HTMLAttributes<HTMLElement> {
  /** Shown between items and hidden from assistive technology. Flips in RTL when it is an icon. */
  separator?: ReactNode;
  /** Collapse the middle items when there are more than this many. */
  maxItems?: number;
  /** Items kept before the collapsed ones. */
  itemsBeforeCollapse?: number;
  /** Items kept after the collapsed ones. */
  itemsAfterCollapse?: number;
  /** Builds the name of the button that reveals collapsed items. */
  expandLabel?: (hiddenCount: number) => string;
  size?: BreadcrumbsSize;
  ref?: Ref<HTMLElement>;
  children: ReactNode;
}

/**
 * The path from the site root to the current page. Long trails collapse
 * their middle into a button that reveals the hidden levels in place.
 */
export function Breadcrumbs({
  separator = <ChevronRightIcon data-directional="" />,
  maxItems,
  itemsBeforeCollapse = 1,
  itemsAfterCollapse = 2,
  expandLabel = (count) => `Show ${String(count)} more ${count === 1 ? 'level' : 'levels'}`,
  size = 'md',
  className,
  children,
  'aria-label': ariaLabel = 'Breadcrumb',
  ...props
}: BreadcrumbsProps) {
  const [expanded, setExpanded] = useState(false);
  const listRef = useRef<HTMLOListElement>(null);
  const focusAfterExpand = useRef(false);
  const items = Children.toArray(children).filter((child): child is ReactElement =>
    isValidElement(child),
  );

  const collapse =
    !expanded &&
    maxItems !== undefined &&
    items.length > maxItems &&
    itemsBeforeCollapse + itemsAfterCollapse < items.length;
  const hiddenCount = collapse ? items.length - itemsBeforeCollapse - itemsAfterCollapse : 0;

  // After expanding, move focus to the first revealed item so it is not lost.
  useLayoutEffect(() => {
    if (!expanded || !focusAfterExpand.current) return;
    focusAfterExpand.current = false;
    const items = Array.from(listRef.current?.children ?? []).slice(itemsBeforeCollapse);
    const target = items
      .map((item) => item.querySelector<HTMLElement>('a[href], button, [tabindex]'))
      .find((element) => element !== null);
    focusElement(target);
  }, [expanded, itemsBeforeCollapse]);

  const renderItem = (item: ReactElement, index: number) => (
    <li key={item.key ?? index} className={styles.item}>
      {index > 0 && (
        <span className={styles.separator} aria-hidden="true">
          {separator}
        </span>
      )}
      {item}
    </li>
  );

  let content: ReactNode;
  if (collapse) {
    const before = items.slice(0, itemsBeforeCollapse);
    const after = items.slice(items.length - itemsAfterCollapse);
    content = (
      <>
        {before.map((item, index) => renderItem(item, index))}
        <li className={styles.item}>
          {itemsBeforeCollapse > 0 && (
            <span className={styles.separator} aria-hidden="true">
              {separator}
            </span>
          )}
          <button
            type="button"
            className={styles.expand}
            aria-label={expandLabel(hiddenCount)}
            onClick={() => {
              focusAfterExpand.current = true;
              setExpanded(true);
            }}
          >
            <span aria-hidden="true">…</span>
          </button>
        </li>
        {after.map((item, index) => renderItem(item, items.length - itemsAfterCollapse + index))}
      </>
    );
  } else {
    content = items.map((item, index) => renderItem(item, index));
  }

  return (
    <nav
      {...props}
      aria-label={ariaLabel}
      className={cx(styles.breadcrumbs, className)}
      data-size={size}
    >
      <ol ref={listRef} className={styles.list}>
        {content}
      </ol>
    </nav>
  );
}

export type BreadcrumbItemProps<E extends ElementType = 'a'> = PolymorphicProps<
  E,
  {
    /** Marks the current page (`aria-current="page"`). */
    current?: boolean;
    /** Icon before the label. */
    icon?: ReactNode;
  }
>;

/**
 * One level in the trail. It is a link when given `href` (or a router link
 * through `as`), otherwise plain text, as for the current page.
 */
export function BreadcrumbItem<E extends ElementType = 'a'>({
  as,
  current = false,
  icon,
  className,
  children,
  ...props
}: BreadcrumbItemProps<E>) {
  const hasHref = 'href' in props && props.href !== undefined;
  const Component: ElementType = as ?? (hasHref ? 'a' : 'span');
  return (
    <Component
      {...props}
      className={cx(styles.link, className)}
      aria-current={current ? 'page' : undefined}
    >
      {icon && (
        <span className={styles.icon} aria-hidden="true">
          {icon}
        </span>
      )}
      <span className={styles.label}>{children}</span>
    </Component>
  );
}
