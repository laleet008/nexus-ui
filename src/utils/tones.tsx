import type { ReactNode } from 'react';
import { ErrorIcon, InfoIcon, SuccessIcon, WarningIcon } from '../icons';

/** Status tones shared by Alert, Banner, Toast, Badge, Tag and Progress. */
export type StatusTone = 'neutral' | 'accent' | 'info' | 'success' | 'warning' | 'danger';

/** Words read before a message so its tone does not rely on colour or icon. */
export const TONE_LABELS: Record<StatusTone, string> = {
  neutral: 'Note',
  accent: 'Note',
  info: 'Information',
  success: 'Success',
  warning: 'Warning',
  danger: 'Error',
};

/** The default icon for a tone. */
export function toneIcon(tone: StatusTone): ReactNode {
  switch (tone) {
    case 'success':
      return <SuccessIcon />;
    case 'warning':
      return <WarningIcon />;
    case 'danger':
      return <ErrorIcon />;
    default:
      return <InfoIcon />;
  }
}
