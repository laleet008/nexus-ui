import { createContext, useContext, type Context } from 'react';

/**
 * Creates a context whose consumer throws a helpful error when used
 * outside its provider. Used by every compound component.
 */
export function createStrictContext<T>(componentName: string): [Context<T | null>, () => T] {
  const context = createContext<T | null>(null);
  context.displayName = `${componentName}Context`;
  function useStrictContext(): T {
    const value = useContext(context);
    if (value === null) {
      throw new Error(`${componentName} parts must be rendered inside <${componentName}>.`);
    }
    return value;
  }
  return [context, useStrictContext];
}
