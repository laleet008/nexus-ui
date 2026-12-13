import type { VirtualElement } from '@floating-ui/dom';
import type { HTMLAttributes, KeyboardEvent, MouseEvent, ReactNode, Ref } from 'react';
import { cx } from '../../utils/cx';
import {
  Menu,
  MenuContent,
  useMenuLevel,
  type MenuContentProps,
  type MenuProps,
} from '../Menu/Menu';
import styles from './ContextMenu.module.css';

export type ContextMenuProps = Omit<MenuProps, 'placement'>;

/**
 * A menu opened by right-clicking (or Shift+F10 / the Menu key) inside a
 * ContextMenuTrigger area. Fill ContextMenuContent with the Menu item parts.
 */
export function ContextMenu(props: ContextMenuProps) {
  return <Menu {...props} placement="bottom-start" />;
}

/** A zero-size reference at a point, used to place the menu at the pointer. */
function pointAnchor(x: number, y: number, contextElement: Element): VirtualElement {
  return {
    contextElement,
    getBoundingClientRect: () => DOMRect.fromRect({ x, y, width: 0, height: 0 }),
  };
}

export interface ContextMenuTriggerProps extends HTMLAttributes<HTMLDivElement> {
  /** Lets the browser's own context menu show instead. */
  disabled?: boolean;
  ref?: Ref<HTMLDivElement>;
  children: ReactNode;
}

/** The area that opens the context menu. It should contain focusable content for keyboard users. */
export function ContextMenuTrigger({
  disabled = false,
  className,
  onContextMenu,
  onKeyDown,
  children,
  ...props
}: ContextMenuTriggerProps) {
  const level = useMenuLevel();

  function openAt(anchor: VirtualElement, returnTo: Element | null) {
    level.returnFocusRef.current =
      returnTo instanceof HTMLElement && returnTo !== document.body ? returnTo : null;
    level.setAnchor(anchor);
    level.openMenu('first');
  }

  return (
    // The area only listens for the context menu gesture; its children stay interactive.
    // eslint-disable-next-line jsx-a11y/no-static-element-interactions
    <div
      {...props}
      className={cx(styles.trigger, className)}
      data-disabled={disabled || undefined}
      data-state={level.open ? 'open' : 'closed'}
      onContextMenu={(event: MouseEvent<HTMLDivElement>) => {
        onContextMenu?.(event);
        if (disabled || event.defaultPrevented) return;
        event.preventDefault();
        openAt(
          pointAnchor(event.clientX, event.clientY, event.currentTarget),
          document.activeElement,
        );
      }}
      onKeyDown={(event: KeyboardEvent<HTMLDivElement>) => {
        onKeyDown?.(event);
        if (disabled || event.defaultPrevented) return;
        const isShortcut = event.key === 'ContextMenu' || (event.key === 'F10' && event.shiftKey);
        if (!isShortcut) return;
        event.preventDefault();
        const target = event.target as HTMLElement;
        const rect = target.getBoundingClientRect();
        openAt(pointAnchor(rect.left, rect.bottom, target), target);
      }}
    >
      {children}
    </div>
  );
}

export interface ContextMenuContentProps extends MenuContentProps {
  /** A context menu has no visible trigger, so it needs its own name. */
  'aria-label': string;
}

/** The popup list, placed at the pointer or below the focused element. */
export function ContextMenuContent(props: ContextMenuContentProps) {
  return <MenuContent {...props} />;
}
