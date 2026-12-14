import type { HTMLAttributes, ReactNode, Ref } from 'react';
import shared from '../../styles/shared.module.css';
import { cx } from '../../utils/cx';
import { TONE_LABELS, type StatusTone } from '../../utils/tones';
import { VisuallyHidden } from '../VisuallyHidden';
import styles from './Timeline.module.css';

export interface TimelineProps extends HTMLAttributes<HTMLOListElement> {
  /** `alternate` puts events on both sides of the line on wide screens. */
  align?: 'start' | 'alternate';
  density?: 'compact' | 'comfortable';
  /** Newest first or oldest first, which only changes how screen readers number events. */
  reversed?: boolean;
  ref?: Ref<HTMLOListElement>;
}

/** Events in time order, joined by a line. */
export function Timeline({
  align = 'start',
  density = 'comfortable',
  reversed,
  className,
  ...props
}: TimelineProps) {
  return (
    <ol
      {...props}
      reversed={reversed}
      className={cx(styles.timeline, className)}
      data-align={align}
      data-density={density}
    />
  );
}

export interface TimelineItemProps extends Omit<HTMLAttributes<HTMLLIElement>, 'title'> {
  title: ReactNode;
  /** When it happened, as people should read it (“2 hours ago”, “12 March”). */
  time?: ReactNode;
  /** Machine-readable date for the `time` element, e.g. `2026-03-12T09:30`. */
  dateTime?: string;
  /** Colours the marker; status tones are also announced. */
  tone?: StatusTone;
  /** Icon or avatar in the marker. */
  icon?: ReactNode;
  /** An event still in progress: hollow marker and dashed line. */
  pending?: boolean;
  /** Read before the title of a pending event. */
  pendingLabel?: string;
  ref?: Ref<HTMLLIElement>;
}

export function TimelineItem({
  title,
  time,
  dateTime,
  tone = 'neutral',
  icon,
  pending = false,
  pendingLabel = 'In progress',
  className,
  children,
  ...props
}: TimelineItemProps) {
  const announceTone = tone !== 'neutral' && tone !== 'accent';
  return (
    <li
      {...props}
      className={cx(shared.toned, styles.item, className)}
      data-tone={tone}
      data-pending={pending ? '' : undefined}
      data-icon={icon ? '' : undefined}
    >
      <span className={styles.marker} aria-hidden="true">
        {icon}
      </span>
      <div className={styles.body}>
        <div className={styles.heading}>
          <span className={styles.title}>
            {pending && <VisuallyHidden>{`${pendingLabel}: `}</VisuallyHidden>}
            {announceTone && <VisuallyHidden>{`${TONE_LABELS[tone]}: `}</VisuallyHidden>}
            {title}
          </span>
          {time !== undefined && (
            <time className={styles.time} dateTime={dateTime}>
              {time}
            </time>
          )}
        </div>
        {children !== undefined && <div className={styles.content}>{children}</div>}
      </div>
    </li>
  );
}
