import type { VirtualElement } from '@floating-ui/dom';
import {
  createContext,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type FocusEvent,
  type HTMLAttributes,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
  type RefObject,
} from 'react';
import { useControllableState } from '../../hooks/useControllableState';
import { useDismiss } from '../../hooks/useDismiss';
import { usePresence } from '../../hooks/usePresence';
import { useTypeahead } from '../../hooks/useTypeahead';
import { CheckIcon, ChevronRightIcon } from '../../icons';
import { Portal } from '../../primitives/Portal';
import { useFloatingPosition, type Placement } from '../../primitives/useFloatingPosition';
import shared from '../../styles/shared.module.css';
import { createStrictContext } from '../../utils/context';
import { cx } from '../../utils/cx';
import { focusElement, isRtl } from '../../utils/dom';
import { isPrintableKey } from '../../utils/keyboard';
import { useMergedRefs } from '../../utils/refs';
import { Button, type ButtonProps } from '../Button';
import { Kbd } from '../Kbd';
import styles from './Menu.module.css';

export type MenuAnchor = Element | VirtualElement;
type FocusTarget = 'first' | 'last' | 'none';

interface MenuLevel {
  open: boolean;
  /** Opens the menu and moves focus to the first or last item. */
  openMenu: (focus: FocusTarget) => void;
  closeMenu: () => void;
  /** Closes this menu and every parent menu, returning focus to the root trigger. */
  closeAll: () => void;
  anchor: MenuAnchor | null;
  setAnchor: (anchor: MenuAnchor | null) => void;
  focusTarget: FocusTarget;
  contentId: string;
  triggerId: string;
  /** Element that gets focus back when the root menu closes. */
  returnFocusRef: RefObject<HTMLElement | null>;
  placement: Placement;
  isSubmenu: boolean;
  /** Which submenu of this level is open. */
  openSubId: string | null;
  setOpenSubId: (id: string | null) => void;
}

const MenuLevelContext = createContext<MenuLevel | null>(null);

function useMenuLevel(): MenuLevel {
  const level = useContext(MenuLevelContext);
  if (!level) throw new Error('Menu parts must be rendered inside <Menu>.');
  return level;
}

const ITEM_SELECTOR = '[role="menuitem"], [role="menuitemcheckbox"], [role="menuitemradio"]';

function getItems(menu: HTMLElement): HTMLElement[] {
  return Array.from(menu.querySelectorAll<HTMLElement>(ITEM_SELECTOR)).filter(
    (item) => item.closest('[role="menu"]') === menu,
  );
}

export interface MenuProps {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  placement?: Placement;
  children: ReactNode;
}

/**
 * A list of actions or options in a popup, opened from a MenuTrigger. Follows
 * the WAI-ARIA menu button pattern, with checkbox and radio items and
 * submenus.
 */
export function Menu({
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  placement = 'bottom-start',
  children,
}: MenuProps) {
  const [open, setOpen] = useControllableState({
    value: openProp,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  });
  const [anchor, setAnchor] = useState<MenuAnchor | null>(null);
  const [focusTarget, setFocusTarget] = useState<FocusTarget>('first');
  const [openSubId, setOpenSubId] = useState<string | null>(null);
  const returnFocusRef = useRef<HTMLElement>(null);
  const contentId = useId();
  const triggerId = useId();

  const level = useMemo<MenuLevel>(() => {
    const closeMenu = () => {
      setOpen(false);
      setOpenSubId(null);
    };
    return {
      open,
      openMenu: (focus) => {
        setFocusTarget(focus);
        setOpen(true);
      },
      closeMenu,
      closeAll: () => {
        closeMenu();
        focusElement(returnFocusRef.current);
      },
      anchor,
      setAnchor,
      focusTarget,
      contentId,
      triggerId,
      returnFocusRef,
      placement,
      isSubmenu: false,
      openSubId,
      setOpenSubId,
    };
  }, [open, setOpen, anchor, focusTarget, contentId, triggerId, placement, openSubId]);

  return <MenuLevelContext.Provider value={level}>{children}</MenuLevelContext.Provider>;
}

export type MenuTriggerProps = ButtonProps;

/** The button that opens the menu. Accepts every Button prop. */
export function MenuTrigger({ onClick, onKeyDown, ref, ...props }: MenuTriggerProps) {
  const level = useMenuLevel();
  const localRef = useRef<HTMLButtonElement>(null);
  const mergedRef = useMergedRefs<HTMLButtonElement>(localRef, ref);
  const { setAnchor, returnFocusRef } = level;

  useLayoutEffect(() => {
    setAnchor(localRef.current);
    returnFocusRef.current = localRef.current;
  }, [setAnchor, returnFocusRef]);

  return (
    <Button
      {...props}
      ref={mergedRef}
      id={level.triggerId}
      aria-haspopup="menu"
      aria-expanded={level.open}
      aria-controls={level.open ? level.contentId : undefined}
      onClick={(event: MouseEvent<HTMLElement>) => {
        onClick?.(event);
        if (event.defaultPrevented) return;
        if (level.open) level.closeMenu();
        else level.openMenu('first');
      }}
      onKeyDown={(event: KeyboardEvent<HTMLButtonElement>) => {
        onKeyDown?.(event);
        if (event.defaultPrevented) return;
        if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
          event.preventDefault();
          level.openMenu(event.key === 'ArrowDown' ? 'first' : 'last');
        }
      }}
    />
  );
}

export interface MenuContentProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
}

/** The popup list. Name it with `aria-label` when there is no MenuTrigger. */
export function MenuContent({ children, className, onKeyDown, ...props }: MenuContentProps) {
  const level = useMenuLevel();
  const presence = usePresence<HTMLDivElement>(level.open);
  const menuRef = useRef<HTMLDivElement>(null);
  const [rtl, setRtl] = useState(false);
  const placement: Placement = level.isSubmenu
    ? rtl
      ? 'left-start'
      : 'right-start'
    : level.placement;
  const floating = useFloatingPosition({
    open: presence.isMounted,
    placement,
    gap: level.isSubmenu ? 2 : 6,
  });
  const setMenu = useMergedRefs<HTMLDivElement>(menuRef, presence.ref, floating.refs.setFloating);
  const typeahead = useTypeahead();
  const anchorElementRef = useRef<Element | null>(null);
  const { setReference } = floating.refs;
  const { anchor } = level;

  useLayoutEffect(() => {
    setReference(anchor);
    anchorElementRef.current = anchor instanceof Element ? anchor : null;
    const directionSource =
      anchor instanceof Element ? anchor : (anchor?.contextElement ?? document.documentElement);
    setRtl(isRtl(directionSource));
  }, [anchor, setReference, presence.isMounted]);

  // Move focus into the menu when it opens.
  useEffect(() => {
    const menu = menuRef.current;
    if (!level.open || !menu || level.focusTarget === 'none') return;
    const items = getItems(menu);
    focusElement((level.focusTarget === 'last' ? items[items.length - 1] : items[0]) ?? menu);
  }, [level.open, level.focusTarget]);

  useDismiss({
    enabled: level.open,
    onDismiss: () => {
      level.closeMenu();
    },
    refs: [anchorElementRef, presence.ref],
    closeOnEscape: false,
  });

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    onKeyDown?.(event);
    const menu = menuRef.current;
    if (event.defaultPrevented || !menu) return;
    // Keys from a nested submenu are handled there.
    const target = event.target as HTMLElement;
    if (target.closest('[role="menu"]') !== menu) return;
    const items = getItems(menu);
    const index = items.indexOf(target);
    const close = isRtl(menu) ? 'ArrowRight' : 'ArrowLeft';

    let next: HTMLElement | undefined;
    switch (event.key) {
      case 'ArrowDown':
        next = items[(index + 1) % items.length];
        break;
      case 'ArrowUp':
        next = items[(index - 1 + items.length) % items.length];
        break;
      case 'Home':
        next = items[0];
        break;
      case 'End':
        next = items[items.length - 1];
        break;
      case 'Escape':
        event.preventDefault();
        event.stopPropagation();
        if (level.isSubmenu) {
          level.closeMenu();
          focusElement(level.returnFocusRef.current);
        } else {
          level.closeAll();
        }
        return;
      case close:
        if (level.isSubmenu) {
          event.preventDefault();
          level.closeMenu();
          focusElement(level.returnFocusRef.current);
        }
        return;
      case 'Tab':
        // Close everything; focus returns to the trigger and Tab moves on from there.
        level.closeAll();
        return;
      default:
        if (isPrintableKey(event)) {
          const labels = items.map((item) => item.textContent.trim());
          const match = typeahead(event.key, labels, index);
          next = items[match];
        }
    }
    if (next) {
      event.preventDefault();
      focusElement(next);
    }
  }

  if (!presence.isMounted) return null;

  return (
    <Portal>
      {/* Keyboard handling for the menu items lives on the container. */}
      {/* eslint-disable-next-line jsx-a11y/interactive-supports-focus */}
      <div
        {...props}
        ref={setMenu}
        id={level.contentId}
        role="menu"
        dir={rtl ? 'rtl' : 'ltr'}
        aria-orientation="vertical"
        aria-labelledby={props['aria-label'] ? undefined : level.triggerId}
        className={cx(shared.floatingSurface, styles.menu, className)}
        style={floating.floatingStyles}
        data-state={presence.state}
        onKeyDown={handleKeyDown}
      >
        {children}
      </div>
    </Portal>
  );
}

interface ItemBaseProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onSelect'> {
  /** Icon before the label. */
  icon?: ReactNode;
  /** Keyboard shortcut hint shown at the end, e.g. ['mod', 'S']. */
  shortcut?: readonly string[];
  disabled?: boolean;
  /** Close the menu after this item is chosen. */
  closeOnSelect?: boolean;
}

function useItemBehaviour(disabled: boolean) {
  const level = useMenuLevel();
  return {
    'aria-disabled': disabled || undefined,
    'data-disabled': disabled || undefined,
    // Hovering moves focus, as in native menus, and closes a sibling submenu.
    onMouseMove: (event: MouseEvent<HTMLDivElement>) => {
      if (document.activeElement !== event.currentTarget) focusElement(event.currentTarget);
    },
    onFocus: (event: FocusEvent<HTMLDivElement>) => {
      if (!event.currentTarget.hasAttribute('aria-haspopup')) level.setOpenSubId(null);
    },
    level,
  };
}

function ItemInner({
  icon,
  children,
  shortcut,
  indicator,
}: {
  icon?: ReactNode;
  children: ReactNode;
  shortcut?: readonly string[] | undefined;
  indicator?: ReactNode;
}) {
  return (
    <>
      {indicator !== undefined && (
        <span className={styles.indicator} aria-hidden="true">
          {indicator}
        </span>
      )}
      {icon && (
        <span className={styles.icon} aria-hidden="true">
          {icon}
        </span>
      )}
      <span className={styles.label}>{children}</span>
      {shortcut && <Kbd keys={shortcut} className={styles.shortcut} />}
    </>
  );
}

export interface MenuItemProps extends ItemBaseProps {
  /** Called when chosen. Call `event.preventDefault()` to keep the menu open. */
  onSelect?: (event: Event) => void;
  /** Style as a destructive action. */
  destructive?: boolean;
  children: ReactNode;
}

/** An action in the menu. */
export function MenuItem({
  icon,
  shortcut,
  disabled = false,
  closeOnSelect = true,
  destructive = false,
  onSelect,
  onClick,
  onKeyDown,
  className,
  children,
  ...props
}: MenuItemProps) {
  const { level, ...behaviour } = useItemBehaviour(disabled);

  function choose() {
    if (disabled) return;
    const event = new Event('menuselect', { cancelable: true });
    onSelect?.(event);
    if (!event.defaultPrevented && closeOnSelect) level.closeAll();
  }

  return (
    <div
      {...props}
      {...behaviour}
      tabIndex={-1}
      role="menuitem"
      className={cx(shared.option, styles.item, className)}
      data-destructive={destructive || undefined}
      onClick={(event) => {
        onClick?.(event);
        choose();
      }}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          choose();
        }
      }}
    >
      <ItemInner icon={icon} shortcut={shortcut}>
        {children}
      </ItemInner>
    </div>
  );
}

export interface MenuCheckboxItemProps extends ItemBaseProps {
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  children: ReactNode;
}

/** A menu item that toggles a setting. The menu stays open by default. */
export function MenuCheckboxItem({
  icon,
  shortcut,
  disabled = false,
  closeOnSelect = false,
  checked: checkedProp,
  defaultChecked = false,
  onCheckedChange,
  onClick,
  onKeyDown,
  className,
  children,
  ...props
}: MenuCheckboxItemProps) {
  const { level, ...behaviour } = useItemBehaviour(disabled);
  const [checked, setChecked] = useControllableState({
    value: checkedProp,
    defaultValue: defaultChecked,
    onChange: onCheckedChange,
  });

  function toggle() {
    if (disabled) return;
    setChecked(!checked);
    if (closeOnSelect) level.closeAll();
  }

  return (
    <div
      {...props}
      {...behaviour}
      tabIndex={-1}
      role="menuitemcheckbox"
      aria-checked={checked}
      className={cx(shared.option, styles.item, className)}
      onClick={(event) => {
        onClick?.(event);
        toggle();
      }}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          toggle();
        }
      }}
    >
      <ItemInner icon={icon} shortcut={shortcut} indicator={checked ? <CheckIcon /> : null}>
        {children}
      </ItemInner>
    </div>
  );
}

const [RadioGroupContext, useRadioGroup] = createStrictContext<{
  value: string | null;
  select: (value: string) => void;
}>('MenuRadioGroup');

export interface MenuRadioGroupProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  'defaultValue' | 'onChange'
> {
  /** Visible heading for the group. */
  label?: ReactNode;
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (value: string) => void;
  children: ReactNode;
}

/** A set of mutually exclusive options inside a menu. */
export function MenuRadioGroup({
  label,
  value,
  defaultValue = null,
  onValueChange,
  children,
  className,
  ...props
}: MenuRadioGroupProps) {
  const [selected, setSelected] = useControllableState<string | null>({
    value,
    defaultValue,
    onChange: (next) => {
      if (next !== null) onValueChange?.(next);
    },
  });
  const labelId = useId();
  const context = useMemo(
    () => ({ value: selected, select: setSelected }),
    [selected, setSelected],
  );
  return (
    <RadioGroupContext.Provider value={context}>
      <div
        {...props}
        role="group"
        aria-labelledby={label ? labelId : undefined}
        className={cx(styles.group, className)}
      >
        {label && (
          <div id={labelId} className={styles.groupLabel} role="presentation">
            {label}
          </div>
        )}
        {children}
      </div>
    </RadioGroupContext.Provider>
  );
}

export interface MenuRadioItemProps extends ItemBaseProps {
  value: string;
  children: ReactNode;
}

/** One option of a MenuRadioGroup. The menu stays open by default. */
export function MenuRadioItem({
  value,
  icon,
  shortcut,
  disabled = false,
  closeOnSelect = false,
  onClick,
  onKeyDown,
  className,
  children,
  ...props
}: MenuRadioItemProps) {
  const { level, ...behaviour } = useItemBehaviour(disabled);
  const group = useRadioGroup();
  const checked = group.value === value;

  function choose() {
    if (disabled) return;
    group.select(value);
    if (closeOnSelect) level.closeAll();
  }

  return (
    <div
      {...props}
      {...behaviour}
      tabIndex={-1}
      role="menuitemradio"
      aria-checked={checked}
      className={cx(shared.option, styles.item, className)}
      onClick={(event) => {
        onClick?.(event);
        choose();
      }}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          choose();
        }
      }}
    >
      <ItemInner
        icon={icon}
        shortcut={shortcut}
        indicator={checked ? <span className={styles.dot} /> : null}
      >
        {children}
      </ItemInner>
    </div>
  );
}

export interface MenuGroupProps extends HTMLAttributes<HTMLDivElement> {
  label?: ReactNode;
  children: ReactNode;
}

/** Groups related items under an optional heading. */
export function MenuGroup({ label, children, className, ...props }: MenuGroupProps) {
  const labelId = useId();
  return (
    <div
      {...props}
      role="group"
      aria-labelledby={label ? labelId : undefined}
      className={cx(styles.group, className)}
    >
      {label && (
        <div id={labelId} className={styles.groupLabel} role="presentation">
          {label}
        </div>
      )}
      {children}
    </div>
  );
}

/** A line between groups of items. */
export function MenuSeparator({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div {...props} role="separator" className={cx(styles.separator, className)} />;
}

const SubContext = createContext<{
  subId: string;
  triggerRef: RefObject<HTMLDivElement | null>;
} | null>(null);

export interface MenuSubProps {
  children: ReactNode;
}

/** A nested menu: put a MenuSubTrigger and a MenuSubContent inside. */
export function MenuSub({ children }: MenuSubProps) {
  const parent = useMenuLevel();
  const subId = useId();
  const contentId = useId();
  const triggerId = useId();
  const triggerRef = useRef<HTMLDivElement>(null);
  const [anchor, setAnchor] = useState<MenuAnchor | null>(null);
  const [focusTarget, setFocusTarget] = useState<FocusTarget>('first');
  const [openSubId, setOpenSubId] = useState<string | null>(null);
  const open = parent.open && parent.openSubId === subId;

  const level = useMemo<MenuLevel>(
    () => ({
      open,
      openMenu: (focus) => {
        setFocusTarget(focus);
        parent.setOpenSubId(subId);
      },
      closeMenu: () => {
        setOpenSubId(null);
        if (parent.openSubId === subId) parent.setOpenSubId(null);
      },
      closeAll: parent.closeAll,
      anchor,
      setAnchor,
      focusTarget,
      contentId,
      triggerId,
      returnFocusRef: triggerRef,
      placement: 'right-start',
      isSubmenu: true,
      openSubId,
      setOpenSubId,
    }),
    [open, parent, subId, anchor, focusTarget, contentId, triggerId, openSubId],
  );
  const sub = useMemo(() => ({ subId, triggerRef }), [subId]);

  return (
    <SubContext.Provider value={sub}>
      <MenuLevelContext.Provider value={level}>{children}</MenuLevelContext.Provider>
    </SubContext.Provider>
  );
}

const SUBMENU_HOVER_DELAY = 120;

export interface MenuSubTriggerProps extends Omit<ItemBaseProps, 'closeOnSelect'> {
  children: ReactNode;
}

/** The item that opens a submenu with →, Enter, Space or hover. */
export function MenuSubTrigger({
  icon,
  disabled = false,
  className,
  children,
  onKeyDown,
  onClick,
  ...props
}: MenuSubTriggerProps) {
  const sub = useContext(SubContext);
  if (!sub) throw new Error('MenuSubTrigger must be rendered inside <MenuSub>.');
  const level = useMenuLevel();
  const { level: _parent, ...behaviour } = useItemBehaviour(disabled);
  const hoverTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const { setAnchor } = level;

  useLayoutEffect(() => {
    setAnchor(sub.triggerRef.current);
  }, [setAnchor, sub.triggerRef]);
  useEffect(() => () => clearTimeout(hoverTimer.current), []);

  return (
    <div
      {...props}
      {...behaviour}
      tabIndex={-1}
      ref={sub.triggerRef}
      id={level.triggerId}
      role="menuitem"
      aria-haspopup="menu"
      aria-expanded={level.open}
      aria-controls={level.open ? level.contentId : undefined}
      className={cx(shared.option, styles.item, className)}
      data-open={level.open || undefined}
      onMouseMove={(event) => {
        behaviour.onMouseMove(event);
        if (disabled || level.open) return;
        clearTimeout(hoverTimer.current);
        hoverTimer.current = setTimeout(() => {
          level.openMenu('none');
        }, SUBMENU_HOVER_DELAY);
      }}
      onMouseLeave={() => {
        clearTimeout(hoverTimer.current);
      }}
      onClick={(event) => {
        onClick?.(event);
        if (!disabled) level.openMenu('first');
      }}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        const open = isRtl(event.currentTarget) ? 'ArrowLeft' : 'ArrowRight';
        if (!disabled && (event.key === open || event.key === 'Enter' || event.key === ' ')) {
          event.preventDefault();
          event.stopPropagation();
          level.openMenu('first');
        }
      }}
    >
      <ItemInner icon={icon}>{children}</ItemInner>
      <ChevronRightIcon className={styles.subIcon} aria-hidden="true" data-directional="" />
    </div>
  );
}

/** The nested list of a MenuSub. */
export function MenuSubContent(props: MenuContentProps) {
  return <MenuContent {...props} />;
}

export { useMenuLevel };
