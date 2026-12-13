import {
  useId,
  useMemo,
  type ElementType,
  type HTMLAttributes,
  type ReactNode,
  type Ref,
} from 'react';
import { useControllableState } from '../../hooks/useControllableState';
import { ChevronDownIcon, ChevronsLeftIcon } from '../../icons';
import { createStrictContext } from '../../utils/context';
import { cx } from '../../utils/cx';
import type { PolymorphicProps } from '../../utils/polymorphic';
import { Tooltip } from '../Tooltip';
import styles from './Sidebar.module.css';

interface SidebarContextValue {
  collapsed: boolean;
  expand: () => void;
}

const [SidebarContext, useSidebarContext] = createStrictContext<SidebarContextValue>('Sidebar');

export interface SidebarProps extends HTMLAttributes<HTMLElement> {
  /** Name of the navigation landmark. */
  'aria-label'?: string;
  /** Icon-only rail mode. */
  collapsed?: boolean;
  defaultCollapsed?: boolean;
  onCollapsedChange?: (collapsed: boolean) => void;
  /** Show the button that collapses and expands the sidebar. */
  collapsible?: boolean;
  /** Content at the top, such as a logo or workspace switcher. */
  header?: ReactNode;
  /** Content at the bottom, such as the signed-in user. */
  footer?: ReactNode;
  labels?: { collapse?: string; expand?: string };
  ref?: Ref<HTMLElement>;
  children: ReactNode;
}

/**
 * Vertical navigation for apps with many sections. It can collapse to an
 * icon rail, where each link shows its name in a tooltip.
 */
export function Sidebar({
  'aria-label': ariaLabel = 'Sidebar',
  collapsed: collapsedProp,
  defaultCollapsed = false,
  onCollapsedChange,
  collapsible = false,
  header,
  footer,
  labels,
  className,
  children,
  ...props
}: SidebarProps) {
  const [collapsed, setCollapsed] = useControllableState({
    value: collapsedProp,
    defaultValue: defaultCollapsed,
    onChange: onCollapsedChange,
  });
  const context = useMemo<SidebarContextValue>(
    () => ({
      collapsed,
      expand: () => {
        setCollapsed(false);
      },
    }),
    [collapsed, setCollapsed],
  );
  const toggleLabel = collapsed
    ? (labels?.expand ?? 'Expand sidebar')
    : (labels?.collapse ?? 'Collapse sidebar');

  return (
    <SidebarContext.Provider value={context}>
      <nav
        {...props}
        aria-label={ariaLabel}
        className={cx(styles.sidebar, className)}
        data-collapsed={collapsed || undefined}
      >
        {header && <div className={styles.header}>{header}</div>}
        <div className={styles.body}>{children}</div>
        {(footer || collapsible) && (
          <div className={styles.footer}>
            {footer}
            {collapsible && (
              <Tooltip content={toggleLabel} type="label" placement="right" disabled={!collapsed}>
                <button
                  type="button"
                  className={styles.toggle}
                  onClick={() => {
                    setCollapsed(!collapsed);
                  }}
                >
                  <ChevronsLeftIcon
                    className={styles.toggleIcon}
                    aria-hidden="true"
                    data-directional=""
                  />
                  <span className={styles.label}>{toggleLabel}</span>
                </button>
              </Tooltip>
            )}
          </div>
        )}
      </nav>
    </SidebarContext.Provider>
  );
}

export interface SidebarSectionProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  /** Visible heading for the section's links. */
  title?: ReactNode;
  children: ReactNode;
}

/** A labelled group of links. */
export function SidebarSection({ title, className, children, ...props }: SidebarSectionProps) {
  const titleId = useId();
  return (
    <div {...props} className={cx(styles.section, className)}>
      {title && (
        <div id={titleId} className={styles.sectionTitle}>
          {title}
        </div>
      )}
      <ul className={styles.list} aria-labelledby={title ? titleId : undefined}>
        {children}
      </ul>
    </div>
  );
}

export type SidebarItemProps<E extends ElementType = 'a'> = PolymorphicProps<
  E,
  {
    icon?: ReactNode;
    /** Marks the link for the current page. */
    current?: boolean;
    /** Trailing content such as a count. Hidden in the collapsed rail. */
    badge?: ReactNode;
  }
>;

/** A link in the sidebar. Pass a router link through `as`. */
export function SidebarItem<E extends ElementType = 'a'>({
  as,
  icon,
  current = false,
  badge,
  className,
  children,
  ...props
}: SidebarItemProps<E>) {
  const sidebar = useSidebarContext();
  const Component: ElementType = as ?? 'a';
  const link = (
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
      {badge !== undefined && (
        <>
          {' '}
          <span className={styles.badge}>{badge}</span>
        </>
      )}
    </Component>
  );
  return (
    <li className={styles.item}>
      {/* The rail shows names in tooltips; expanded, the visible label is enough. */}
      <Tooltip content={children} type="label" placement="right" disabled={!sidebar.collapsed}>
        {link}
      </Tooltip>
    </li>
  );
}

export interface SidebarGroupProps extends Omit<HTMLAttributes<HTMLLIElement>, 'children'> {
  label: ReactNode;
  icon?: ReactNode;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Highlights the group when one of its links is the current page. */
  current?: boolean;
  children: ReactNode;
}

/**
 * A disclosure of nested links. In the collapsed rail, pressing it expands
 * the sidebar so the links can be shown.
 */
export function SidebarGroup({
  label,
  icon,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  current = false,
  className,
  children,
  ...props
}: SidebarGroupProps) {
  const sidebar = useSidebarContext();
  const [open, setOpen] = useControllableState({
    value: openProp,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  });
  const listId = useId();
  const expanded = open && !sidebar.collapsed;
  const button = (
    <button
      type="button"
      className={styles.link}
      aria-expanded={expanded}
      aria-controls={expanded ? listId : undefined}
      data-current={current || undefined}
      onClick={() => {
        if (sidebar.collapsed) {
          sidebar.expand();
          setOpen(true);
        } else {
          setOpen(!open);
        }
      }}
    >
      {icon && (
        <span className={styles.icon} aria-hidden="true">
          {icon}
        </span>
      )}
      <span className={styles.label}>{label}</span>
      <ChevronDownIcon className={styles.chevron} aria-hidden="true" />
    </button>
  );
  return (
    <li {...props} className={cx(styles.item, className)}>
      <Tooltip content={label} type="label" placement="right" disabled={!sidebar.collapsed}>
        {button}
      </Tooltip>
      {expanded && (
        <ul id={listId} className={styles.nested}>
          {children}
        </ul>
      )}
    </li>
  );
}
