import type { ComponentPropsWithRef, ElementType } from 'react';

/**
 * Props for components that render a configurable element via `as`.
 * Own props take precedence over the element's native props.
 */
export type PolymorphicProps<E extends ElementType, Own = object> = Own & {
  /** Element or component to render. */
  as?: E;
} & Omit<ComponentPropsWithRef<E>, keyof Own | 'as'>;
