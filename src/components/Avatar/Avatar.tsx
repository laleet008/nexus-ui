import {
  Children,
  createContext,
  isValidElement,
  useContext,
  useMemo,
  useState,
  type HTMLAttributes,
  type ReactNode,
  type Ref,
} from 'react';
import { UserIcon } from '../../icons';
import { cx } from '../../utils/cx';
import styles from './Avatar.module.css';
import { colorFromName, getInitials, type AvatarColor } from './avatarUtils';

export type AvatarSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';
export type AvatarShape = 'circle' | 'square';
export type AvatarStatus = 'online' | 'away' | 'busy' | 'offline';

const STATUS_LABELS: Record<AvatarStatus, string> = {
  online: 'Online',
  away: 'Away',
  busy: 'Busy',
  offline: 'Offline',
};

const AvatarGroupContext = createContext<{ size: AvatarSize; shape: AvatarShape } | null>(null);

export interface AvatarProps extends HTMLAttributes<HTMLSpanElement> {
  /** The person or entity's name: the accessible name and the source of initials. */
  name?: string;
  src?: string;
  srcSet?: string;
  /** Shown while the image loads or when it fails. Defaults to initials, then a person icon. */
  fallback?: ReactNode;
  size?: AvatarSize;
  shape?: AvatarShape;
  /** Background for the initials fallback. Defaults to a colour derived from `name`. */
  color?: AvatarColor;
  status?: AvatarStatus;
  /** Words for the status, e.g. for translation. */
  statusLabels?: Partial<Record<AvatarStatus, string>>;
  /** Hide from assistive technology when the name is already next to it. */
  decorative?: boolean;
  ref?: Ref<HTMLSpanElement>;
}

type LoadState = 'loading' | 'loaded' | 'error';

/**
 * A picture of a person or entity, falling back to initials and then an
 * icon. Exposed as a single image named after the person (and status).
 */
export function Avatar({
  name,
  src,
  srcSet,
  fallback,
  size: sizeProp,
  shape: shapeProp,
  color,
  status,
  statusLabels,
  decorative = false,
  className,
  ref,
  ...props
}: AvatarProps) {
  const group = useContext(AvatarGroupContext);
  const size = sizeProp ?? group?.size ?? 'md';
  const shape = shapeProp ?? group?.shape ?? 'circle';
  const [load, setLoad] = useState<{ src: string | undefined; state: LoadState }>({
    src,
    state: 'loading',
  });
  // Reset when the source changes, without an effect and a flash of the old state.
  if (load.src !== src) setLoad({ src, state: 'loading' });
  const state = load.src === src ? load.state : 'loading';
  const showImage = src !== undefined && state !== 'error';
  const initials = name ? getInitials(name) : '';
  const statusText = status ? { ...STATUS_LABELS, ...statusLabels }[status] : undefined;
  const label = [name, statusText].filter(Boolean).join(', ');

  const fallbackContent = fallback ?? (initials || <UserIcon />);

  return (
    <span
      role={decorative ? undefined : 'img'}
      aria-label={decorative || !label ? undefined : label}
      aria-hidden={decorative || undefined}
      {...props}
      ref={ref}
      className={cx(styles.avatar, className)}
      data-size={size}
      data-shape={shape}
      data-color={color ?? (name ? colorFromName(name) : 'neutral')}
      data-state={showImage ? state : 'fallback'}
    >
      {showImage && (
        <img
          className={styles.image}
          src={src}
          srcSet={srcSet}
          alt=""
          onLoad={() => {
            setLoad({ src, state: 'loaded' });
          }}
          onError={() => {
            setLoad({ src, state: 'error' });
          }}
        />
      )}
      {(!showImage || state === 'loading') && (
        <span className={styles.fallback} aria-hidden="true">
          {fallbackContent}
        </span>
      )}
      {status && <span className={styles.status} data-status={status} aria-hidden="true" />}
    </span>
  );
}

export interface AvatarGroupProps extends HTMLAttributes<HTMLDivElement> {
  /** Show at most this many avatars, then a “+N” counter. */
  max?: number;
  /** Total number of people, when more exist than the avatars passed in. */
  total?: number;
  size?: AvatarSize;
  shape?: AvatarShape;
  /** Builds the accessible name of the overflow counter. */
  moreLabel?: (count: number) => string;
  ref?: Ref<HTMLDivElement>;
}

/** Overlapping avatars with an overflow count, for owners, attendees and the like. */
export function AvatarGroup({
  max,
  total,
  size = 'md',
  shape = 'circle',
  moreLabel = (count) => `${String(count)} more`,
  className,
  children,
  ref,
  ...props
}: AvatarGroupProps) {
  const avatars = Children.toArray(children).filter(isValidElement);
  const visible = max === undefined ? avatars : avatars.slice(0, Math.max(0, max));
  const overflow = Math.max(0, (total ?? avatars.length) - visible.length);
  const context = useMemo(() => ({ size, shape }), [size, shape]);
  return (
    <AvatarGroupContext value={context}>
      <div role="group" {...props} ref={ref} className={cx(styles.group, className)}>
        {visible}
        {overflow > 0 && (
          <span
            role="img"
            aria-label={moreLabel(overflow)}
            className={cx(styles.avatar, styles.more)}
            data-size={size}
            data-shape={shape}
            data-color="neutral"
          >
            <span className={styles.fallback} aria-hidden="true">
              +{overflow}
            </span>
          </span>
        )}
      </div>
    </AvatarGroupContext>
  );
}
