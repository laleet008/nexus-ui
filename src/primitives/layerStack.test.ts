import { describe, expect, it } from 'vitest';
import {
  getLayerCount,
  isInsideHigherLayer,
  isTopLayer,
  pushLayer,
  type Layer,
} from './layerStack';

function element() {
  const node = document.createElement('div');
  document.body.append(node);
  return node;
}

describe('layerStack', () => {
  it('treats layers that share an element as one overlay', () => {
    const anchor = element();
    const panel = element();
    const dismissLayer: Layer = { getElements: () => [anchor, panel] };
    const trapLayer: Layer = { getElements: () => [panel] };
    const removeDismiss = pushLayer(dismissLayer);
    const removeTrap = pushLayer(trapLayer);
    expect(isTopLayer(dismissLayer)).toBe(true);
    expect(isTopLayer(trapLayer)).toBe(true);

    const nestedPanel = element();
    const nested: Layer = { getElements: () => [nestedPanel] };
    const removeNested = pushLayer(nested);
    expect(isTopLayer(dismissLayer)).toBe(false);
    expect(isTopLayer(nested)).toBe(true);
    expect(isInsideHigherLayer(dismissLayer, nestedPanel)).toBe(true);
    expect(isInsideHigherLayer(dismissLayer, null)).toBe(false);

    removeNested();
    removeTrap();
    removeDismiss();
    expect(getLayerCount()).toBe(0);
    expect(isTopLayer(dismissLayer)).toBe(false);
  });

  it('inserts a parent beneath a child layer that registered first', () => {
    const outerPanel = element();
    const innerPanel = document.createElement('div');
    outerPanel.append(innerPanel);
    const inner: Layer = { getElements: () => [innerPanel] };
    const outer: Layer = { getElements: () => [outerPanel] };
    const removeInner = pushLayer(inner);
    const removeOuter = pushLayer(outer);
    expect(isTopLayer(inner)).toBe(true);
    expect(isTopLayer(outer)).toBe(false);
    removeOuter();
    removeInner();
  });
});
