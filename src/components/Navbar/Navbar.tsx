import {
  useId,
  useMemo,
  useRef,
  useState,
  type ElementType,
  type FocusEvent,
  type HTMLAttributes,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
  type Ref,
} from 'react';
import { flushSync } from 'react-dom';
import { useDismiss } from '../../hooks/useDismiss';
import { useMediaQuery } from '../../hooks/useMediaQuery';
import { ChevronDownIcon, CloseIcon, MenuIcon } from '../../icons';
import { createStrictContext } from '../../utils/context';
import { cx } from '../../utils/cx';
import { focusElement } from '../../utils/dom';
import type { PolymorphicProps } from '../../utils/polymorphic';
import styles from './Navbar.module.css';

interface NavbarContextValue {
  /** True below the collapse breakpoint, where links live in a toggled panel. */
  collapsed: boolean;
  closeMenu: () => void;
}

const [NavbarContext, useNavbarContext] = createStrictContext<NavbarContextValue>('Navbar');

export interface NavbarProps extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
  /** Logo or product name, usually a link home. */
  brand?: ReactNode;
  /** Content at the end, such as search, notifications and the account menu. */
  actions?: ReactNode;
  /** Name of the navigation landmark. */
  navLabel?: string;
  /** Name of the button that shows the links on small screens. */
  menuLabel?: string;
  /** Width below which links collapse behind the menu button. */
  collapseBelow?: string;
  sticky?: boolean;
  variant?: 'surface' | 'transparent';
  /** Open state of the small-screen menu. */
  menuOpen?: boolean;
  onMenuOpenChange?: (open: boolean) => void;
  ref?: Ref<HTMLElement>;
  children: ReactNode;
}

/**
 * The top bar of an app or site: brand, primary links and actions. On small
 * screens the links move behind a menu button (a disclosure, not a menu).
 */
export function Navbar({
  brand,
  actions,
  navLabel = 'Main',
  menuLabel = 'Menu',
  collapseBelow = '48rem',
  sticky = false,
  variant = 'surface',
  menuOpen: menuOpenProp,
  onMenuOpenChange,
  className,
  children,
  ...props
}: NavbarProps) {
  const collapsed = useMediaQuery(`(max-width: ${collapseBelow})`);
  const [menuOpenState, setMenuOpenState] = useState(false);
  const menuOpen = menuOpenProp ?? menuOpenState;
  const setMenuOpen = (open: boolean) => {
    if (menuOpenProp === undefined) setMenuOpenState(open);
    onMenuOpenChange?.(open);
  };
  const toggleRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLUListElement>(null);
  const listId = useId();
  const expanded = collapsed && menuOpen;

  useDismiss({
    enabled: expanded,
    onDismiss: (reason) => {
      setMenuOpen(false);
      if (reason === 'escape') focusElement(toggleRef.current);
    },
    refs: [toggleRef, panelRef],
  });

  const context = useMemo<NavbarContextValue>(
    () => ({
      collapsed,
      closeMenu: () => {
        if (menuOpenProp === undefined) setMenuOpenState(false);
        onMenuOpenChange?.(false);
      },
    }),
    [collapsed, menuOpenProp, onMenuOpenChange],
  );

  return (
    <NavbarContext.Provider value={context}>
      <header
        {...props}
        className={cx(styles.navbar, className)}
        data-sticky={sticky || undefined}
        data-variant={variant}
        data-collapsed={collapsed || undefined}
      >
        <div className={styles.inner}>
          {brand && <div className={styles.brand}>{brand}</div>}
          <nav aria-label={navLabel} className={styles.nav}>
            {collapsed && (
              <button
                ref={toggleRef}
                type="button"
                className={styles.toggle}
                aria-expanded={menuOpen}
                aria-controls={listId}
                onClick={() => {
                  setMenuOpen(!menuOpen);
                }}
              >
                {menuOpen ? <CloseIcon aria-hidden="true" /> : <MenuIcon aria-hidden="true" />}
                <span className={styles.toggleLabel}>{menuLabel}</span>
              </button>
            )}
            <ul
              ref={panelRef}
              id={listId}
              className={styles.list}
              data-panel={collapsed || undefined}
              hidden={collapsed && !menuOpen}
            >
              {children}
            </ul>
          </nav>
          {actions && <div className={styles.actions}>{actions}</div>}
        </div>
      </header>
    </NavbarContext.Provider>
  );
}

export type NavbarLinkProps<E extends ElementType = 'a'> = PolymorphicProps<
  E,
  {
    /** Marks the link for the current page. */
    current?: boolean;
    icon?: ReactNode;
    onClick?: (event: MouseEvent<HTMLElement>) => void;
  }
>;

/** A top-level or dropdown link. Pass a router link through `as`. */
export function NavbarLink<E extends ElementType = 'a'>({
  as,
  current = false,
  icon,
  className,
  onClick,
  children,
  ...props
}: NavbarLinkProps<E>) {
  const navbar = useNavbarContext();
  const Component: ElementType = as ?? 'a';
  return (
    <li className={styles.item}>
      <Component
        {...props}
        className={cx(styles.link, className)}
        aria-current={current ? 'page' : undefined}
        onClick={(event: MouseEvent<HTMLElement>) => {
          onClick?.(event);
          // Following a link from the small-screen panel closes it.
          if (navbar.collapsed) navbar.closeMenu();
        }}
      >
        {icon && (
          <span className={styles.icon} aria-hidden="true">
            {icon}
          </span>
        )}
        {children}
      </Component>
    </li>
  );
}

export interface NavbarDropdownProps extends Omit<HTMLAttributes<HTMLLIElement>, 'children'> {
  label: ReactNode;
  icon?: ReactNode;
  /** Highlights the button when one of its links is the current page. */
  current?: boolean;
  children: ReactNode;
}

/**
 * A button that shows a group of links, following the WAI-ARIA disclosure
 * navigation pattern. Escape, an outside press or moving focus away closes it.
 */
export function NavbarDropdown({
  label,
  icon,
  current = false,
  className,
  children,
  ...props
}: NavbarDropdownProps) {
  const navbar = useNavbarContext();
  const [open, setOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const listId = useId();

  useDismiss({
    enabled: open,
    onDismiss: (reason) => {
      setOpen(false);
      if (reason === 'escape') focusElement(buttonRef.current);
    },
    refs: [buttonRef, listRef],
  });

  return (
    // Focus leaving the dropdown and the down arrow on its button are handled here.
    // eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions
    <li
      {...props}
      className={cx(styles.item, styles.dropdown, className)}
      onBlur={(event: FocusEvent<HTMLLIElement>) => {
        // Close when focus leaves the dropdown, except in the small-screen panel
        // where the links are part of one long list.
        const next = event.relatedTarget;
        if (!navbar.collapsed && next instanceof Node && !event.currentTarget.contains(next)) {
          setOpen(false);
        }
      }}
      onKeyDown={(event: KeyboardEvent<HTMLLIElement>) => {
        if (event.key !== 'ArrowDown' || event.target !== buttonRef.current) return;
        // Down arrow on the button opens the list and moves to its first link.
        event.preventDefault();
        flushSync(() => {
          setOpen(true);
        });
        focusElement(listRef.current?.querySelector<HTMLElement>('a, button'));
      }}
    >
      <button
        ref={buttonRef}
        type="button"
        className={styles.link}
        aria-expanded={open}
        aria-controls={listId}
        data-current={current || undefined}
        onClick={() => {
          setOpen(!open);
        }}
      >
        {icon && (
          <span className={styles.icon} aria-hidden="true">
            {icon}
          </span>
        )}
        {label}
        <ChevronDownIcon className={styles.chevron} aria-hidden="true" />
      </button>
      <ul ref={listRef} id={listId} className={styles.submenu} hidden={!open}>
        {children}
      </ul>
    </li>
  );
}
