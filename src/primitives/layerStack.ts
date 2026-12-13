/**
 * Tracks open layers (dialogs, popovers, menus) in the order they opened.
 * Escape and outside-click dismissal and focus trapping only act on the
 * topmost layer, so nested overlays close one at a time.
 */
export interface Layer {
  getElements: () => readonly (Element | null | undefined)[];
}

const stack: Layer[] = [];

function containsLayer(outer: Layer, inner: Layer): boolean {
  const outerElements = outer.getElements();
  return inner
    .getElements()
    .some((element) => element && outerElements.some((o) => o !== element && o?.contains(element)));
}

/**
 * Registers a layer. Layers normally stack in opening order, but React runs
 * child effects first, so when nested layers mount together the parent is
 * inserted beneath any layer it already contains.
 */
export function pushLayer(layer: Layer): () => void {
  const containedIndex = stack.findIndex((existing) => containsLayer(layer, existing));
  if (containedIndex === -1) stack.push(layer);
  else stack.splice(containedIndex, 0, layer);
  return () => {
    const index = stack.indexOf(layer);
    if (index !== -1) stack.splice(index, 1);
  };
}

function sharesElement(a: Layer, b: Layer): boolean {
  const elements = a.getElements();
  return b.getElements().some((element) => element && elements.includes(element));
}

/**
 * True when no other overlay is open above this one. One overlay can register
 * several layers (dismissal and focus trap), so layers above it that share an
 * element with it count as the same overlay.
 */
export function isTopLayer(layer: Layer): boolean {
  const index = stack.indexOf(layer);
  if (index === -1) return false;
  return stack.slice(index + 1).every((higher) => sharesElement(layer, higher));
}

/** True when target lies inside a layer opened after the given one. */
export function isInsideHigherLayer(layer: Layer, target: EventTarget | null): boolean {
  if (!(target instanceof Node)) return false;
  const index = stack.indexOf(layer);
  return stack
    .slice(index + 1)
    .some((higher) => higher.getElements().some((element) => element?.contains(target)));
}

export function getLayerCount(): number {
  return stack.length;
}
