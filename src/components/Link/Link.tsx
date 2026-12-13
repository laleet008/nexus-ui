import type { ElementType } from 'react';
import { ExternalLinkIcon } from '../../icons';
import { cx } from '../../utils/cx';
import type { PolymorphicProps } from '../../utils/polymorphic';
import { VisuallyHidden } from '../VisuallyHidden';
import styles from './Link.module.css';

export type LinkVariant = 'default' | 'subtle' | 'standalone';

export type LinkProps<E extends ElementType = 'a'> = PolymorphicProps<
  E,
  {
    /** `default` for inline links, `subtle` inherits colour, `standalone` for links outside prose. */
    variant?: LinkVariant;
    /** Open in a new tab with safe `rel` values, an icon and a spoken hint. */
    external?: boolean;
    /** Text announced for external links. */
    externalLabel?: string;
    /** Marks the link as the current page (`aria-current="page"`). */
    current?: boolean;
  }
>;

/**
 * Navigates to another page or location. Supports router links through `as`.
 * Links always look like links: underlined in prose, with a visible focus ring.
 */
export function Link<E extends ElementType = 'a'>({
  as,
  variant = 'default',
  external = false,
  externalLabel = '(opens in a new tab)',
  current = false,
  className,
  children,
  ...props
}: LinkProps<E>) {
  const Component: ElementType = as ?? 'a';
  const externalProps = external ? { target: '_blank', rel: 'noopener noreferrer' } : {};
  return (
    <Component
      className={cx(styles.link, className)}
      data-variant={variant}
      aria-current={current ? 'page' : undefined}
      {...externalProps}
      {...props}
    >
      {children}
      {external && (
        <>
          <ExternalLinkIcon className={styles.icon} />{' '}
          <VisuallyHidden>{externalLabel}</VisuallyHidden>
        </>
      )}
    </Component>
  );
}
