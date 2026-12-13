const FOCUSABLE_SELECTOR = [
  'a[href]',
  'area[href]',
  'button:not([disabled])',
  'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  'iframe',
  'audio[controls]',
  'video[controls]',
  '[contenteditable]:not([contenteditable="false"])',
  '[tabindex]',
].join(',');

function isHidden(element: HTMLElement): boolean {
  if (element.hidden) return true;
  if (element.closest('[inert]')) return true;
  const style = element.ownerDocument.defaultView?.getComputedStyle(element);
  return style?.visibility === 'hidden' || style?.display === 'none';
}

/** Elements that can receive focus by script, in DOM order. */
export function getFocusableElements(container: HTMLElement): HTMLElement[] {
  return Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
    (element) => !isHidden(element) && element.getAttribute('aria-hidden') !== 'true',
  );
}

/** Elements reachable with the Tab key, in DOM order. */
export function getTabbableElements(container: HTMLElement): HTMLElement[] {
  return getFocusableElements(container).filter((element) => element.tabIndex >= 0);
}

/** True when the nearest ancestor with a dir attribute is right-to-left. */
export function isRtl(element: Element | null | undefined): boolean {
  const owner = element?.closest('[dir]');
  if (owner) return owner.getAttribute('dir') === 'rtl';
  return element?.ownerDocument.documentElement.getAttribute('dir') === 'rtl';
}

/** True when target is inside any of the given elements. */
export function containsTarget(
  elements: readonly (Element | null | undefined)[],
  target: EventTarget | null,
): boolean {
  if (!(target instanceof Node)) return false;
  return elements.some((element) => element?.contains(target) ?? false);
}

/** Focuses an element without scrolling the page. */
export function focusElement(element: HTMLElement | null | undefined): void {
  element?.focus({ preventScroll: true });
}

export const canUseDOM = typeof window !== 'undefined' && typeof document !== 'undefined';
