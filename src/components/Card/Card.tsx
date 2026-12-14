import type { ElementType, HTMLAttributes, MouseEventHandler, ReactNode, Ref } from 'react';
import { cx } from '../../utils/cx';
import type { PolymorphicProps } from '../../utils/polymorphic';
import { AspectRatio } from '../AspectRatio';
import { Skeleton, SkeletonText } from '../Skeleton';
import { VisuallyHidden } from '../VisuallyHidden';
import styles from './Card.module.css';

export type CardVariant = 'outlined' | 'elevated' | 'filled';
export type CardPadding = 'none' | 'sm' | 'md' | 'lg';

export type CardProps<E extends ElementType = 'article'> = PolymorphicProps<
  E,
  {
    variant?: CardVariant;
    /** Space inside each section. Media stays edge to edge. */
    padding?: CardPadding;
    /** Media beside the content instead of above it (stacks again on small screens). */
    orientation?: 'vertical' | 'horizontal';
    /** Highlights the card, e.g. the chosen plan. Pair it with text that says so. */
    selected?: boolean;
    /** Replaces the content with a skeleton and marks the card busy. */
    loading?: boolean;
    /** Spoken while loading. */
    loadingLabel?: string;
  }
>;

/**
 * A container for one subject: media, a title, details and actions. Give a
 * CardTitle an `href` to make the whole card clickable through one link.
 */
export function Card<E extends ElementType = 'article'>({
  as,
  variant = 'outlined',
  padding = 'md',
  orientation = 'vertical',
  selected = false,
  loading = false,
  loadingLabel = 'Loading',
  className,
  children,
  ...props
}: CardProps<E>) {
  const Component: ElementType = as ?? 'article';
  return (
    <Component
      {...props}
      className={cx(styles.card, className)}
      data-variant={variant}
      data-padding={padding}
      data-orientation={orientation}
      data-selected={selected ? '' : undefined}
      aria-busy={loading || undefined}
    >
      {loading ? (
        <div className={styles.section}>
          <VisuallyHidden>{loadingLabel}</VisuallyHidden>
          <div className={styles.loading}>
            <Skeleton variant="rect" height="8rem" />
            <Skeleton width="60%" />
            <SkeletonText lines={2} />
          </div>
        </div>
      ) : (
        children
      )}
    </Component>
  );
}

export interface CardHeaderProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  title?: ReactNode;
  /** Heading level of `title`. */
  headingLevel?: 2 | 3 | 4 | 5 | 6;
  /** Supporting text under the title. */
  description?: ReactNode;
  /** Leading element such as an Avatar or icon. */
  media?: ReactNode;
  /** Trailing control such as a menu button. Kept above a card-wide link. */
  action?: ReactNode;
  ref?: Ref<HTMLDivElement>;
}

/** Title row with optional media, description and a trailing action. */
export function CardHeader({
  title,
  headingLevel = 3,
  description,
  media,
  action,
  className,
  children,
  ...props
}: CardHeaderProps) {
  return (
    <div {...props} className={cx(styles.section, styles.header, className)}>
      {media && <div className={styles.headerMedia}>{media}</div>}
      <div className={styles.headerText}>
        {title !== undefined && <CardTitle level={headingLevel}>{title}</CardTitle>}
        {description !== undefined && <p className={styles.description}>{description}</p>}
        {children}
      </div>
      {action && <div className={cx(styles.headerAction, styles.raised)}>{action}</div>}
    </div>
  );
}

export interface CardTitleProps extends HTMLAttributes<HTMLHeadingElement> {
  level?: 2 | 3 | 4 | 5 | 6;
  /** Makes the title a link that covers the whole card. */
  href?: string;
  /** Element or router component for the link, e.g. a router `Link`. */
  linkAs?: ElementType;
  /** Click handler for the link, e.g. client-side navigation. */
  onLinkClick?: MouseEventHandler<HTMLAnchorElement>;
  ref?: Ref<HTMLHeadingElement>;
}

/**
 * The card's heading. With `href` it holds the card's only link, stretched
 * over the card, so the card reads as one link named by its title.
 */
export function CardTitle({
  level = 3,
  href,
  linkAs: LinkComponent = 'a',
  onLinkClick,
  className,
  children,
  ...props
}: CardTitleProps) {
  const Heading = `h${String(level)}` as `h${typeof level}`;
  return (
    <Heading {...props} className={cx(styles.title, className)}>
      {href === undefined ? (
        children
      ) : (
        <LinkComponent href={href} className={styles.link} onClick={onLinkClick}>
          {children}
        </LinkComponent>
      )}
    </Heading>
  );
}

export interface CardMediaProps extends HTMLAttributes<HTMLDivElement> {
  /** Width divided by height. Omit to let the media size itself. */
  ratio?: number;
  ref?: Ref<HTMLDivElement>;
}

/** Edge-to-edge image or video. Mark purely decorative images with `alt=""`. */
export function CardMedia({ ratio, className, children, ...props }: CardMediaProps) {
  return (
    <div {...props} className={cx(styles.media, className)}>
      {ratio === undefined ? children : <AspectRatio ratio={ratio}>{children}</AspectRatio>}
    </div>
  );
}

export interface CardSectionProps extends HTMLAttributes<HTMLDivElement> {
  ref?: Ref<HTMLDivElement>;
}

/** The main content. */
export function CardBody({ className, ...props }: CardSectionProps) {
  return <div {...props} className={cx(styles.section, styles.body, className)} />;
}

export interface CardFooterProps extends CardSectionProps {
  /** How actions line up. */
  justify?: 'start' | 'end' | 'between';
  /** Draw a divider above. */
  divided?: boolean;
}

/** Actions and metadata. Controls inside stay usable above a card-wide link. */
export function CardFooter({
  justify = 'start',
  divided = false,
  className,
  ...props
}: CardFooterProps) {
  return (
    <div
      {...props}
      className={cx(styles.section, styles.footer, styles.raised, className)}
      data-justify={justify}
      data-divided={divided ? '' : undefined}
    />
  );
}
