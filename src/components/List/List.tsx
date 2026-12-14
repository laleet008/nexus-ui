import {
  Children,
  createContext,
  useContext,
  useMemo,
  type ElementType,
  type HTMLAttributes,
  type MouseEventHandler,
  type ReactNode,
  type Ref,
} from 'react';
import { cx } from '../../utils/cx';
import styles from './List.module.css';

export type ListVariant = 'plain' | 'divided' | 'bordered';
export type ListDensity = 'compact' | 'comfortable';

const ListContext = createContext<{ ordered: boolean }>({ ordered: false });

export interface ListProps extends HTMLAttributes<HTMLUListElement | HTMLOListElement> {
  /** Use `ol` when order matters (ranked results, steps). */
  ordered?: boolean;
  variant?: ListVariant;
  density?: ListDensity;
  /** Shown instead of the list when there are no items. */
  emptyState?: ReactNode;
  ref?: Ref<HTMLUListElement & HTMLOListElement>;
}

/**
 * A vertical list of items with optional leading media, supporting text
 * and trailing content. Items can be links or buttons.
 */
export function List({
  ordered = false,
  variant = 'plain',
  density = 'comfortable',
  emptyState,
  className,
  children,
  ...props
}: ListProps) {
  const context = useMemo(() => ({ ordered }), [ordered]);
  if (Children.count(children) === 0 && emptyState !== undefined) {
    return <div className={styles.empty}>{emptyState}</div>;
  }
  const Component = ordered ? 'ol' : 'ul';
  return (
    <ListContext value={context}>
      <Component
        {...props}
        className={cx(styles.list, className)}
        data-variant={variant}
        data-density={density}
      >
        {children}
      </Component>
    </ListContext>
  );
}

export interface ListItemProps extends Omit<HTMLAttributes<HTMLLIElement>, 'onClick'> {
  /** Leading avatar, icon or checkbox. */
  start?: ReactNode;
  /** Trailing metadata or actions. Controls here stay separately clickable. */
  end?: ReactNode;
  /** Secondary line under the main text. */
  description?: ReactNode;
  /** Makes the item a link that covers the row. */
  href?: string;
  /** Element or router component for `href`. */
  linkAs?: ElementType;
  /** Makes the item a button that covers the row (ignored with `href`). */
  onClick?: MouseEventHandler<HTMLElement>;
  /** Marks the current item, e.g. the open conversation. */
  current?: boolean;
  disabled?: boolean;
  ref?: Ref<HTMLLIElement>;
}

export function ListItem({
  start,
  end,
  description,
  href,
  linkAs: LinkComponent = 'a',
  onClick,
  current = false,
  disabled = false,
  className,
  children,
  ...props
}: ListItemProps) {
  const { ordered } = useContext(ListContext);
  const interactive = href !== undefined || onClick !== undefined;
  let primary: ReactNode = children;
  if (href !== undefined) {
    // A disabled link loses its href (so it cannot be followed) but keeps its role.
    primary = (
      <LinkComponent
        href={disabled ? undefined : href}
        role={disabled ? 'link' : undefined}
        aria-disabled={disabled || undefined}
        className={styles.action}
        aria-current={current ? 'page' : undefined}
        onClick={disabled ? undefined : onClick}
      >
        {children}
      </LinkComponent>
    );
  } else if (interactive) {
    primary = (
      <button
        type="button"
        className={styles.action}
        aria-current={current || undefined}
        disabled={disabled}
        onClick={onClick}
      >
        {children}
      </button>
    );
  }
  return (
    <li
      {...props}
      className={cx(styles.item, className)}
      data-interactive={interactive ? '' : undefined}
      data-current={current ? '' : undefined}
      data-disabled={disabled ? '' : undefined}
      data-ordered={ordered ? '' : undefined}
    >
      {start && <span className={styles.start}>{start}</span>}
      <span className={styles.content}>
        <span className={styles.primary}>{primary}</span>
        {description && <span className={styles.description}>{description}</span>}
      </span>
      {end && <span className={styles.end}>{end}</span>}
    </li>
  );
}
