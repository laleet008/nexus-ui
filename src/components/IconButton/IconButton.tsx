import type { ElementType, ReactNode } from 'react';
import type { PolymorphicProps } from '../../utils/polymorphic';
import { Button, type ButtonOwnProps } from '../Button';

export type IconButtonProps<E extends ElementType = 'button'> = PolymorphicProps<
  E,
  Omit<ButtonOwnProps, 'startIcon' | 'endIcon' | 'fullWidth' | 'loadingText' | 'children'> & {
    /** Accessible name. Required because the button has no visible text. */
    label: string;
    /** The icon to show. It is hidden from assistive technology. */
    icon: ReactNode;
    /** Square (default) or circular button. */
    shape?: 'square' | 'circle';
  }
>;

/**
 * A button that shows only an icon. The `label` becomes the accessible name
 * and a native tooltip, so the action is clear to every user.
 */
export function IconButton<E extends ElementType = 'button'>({
  label,
  icon,
  shape = 'square',
  variant = 'ghost',
  title,
  ...props
}: IconButtonProps<E>) {
  return (
    <Button
      // TypeScript cannot narrow the generic rest props to Button's; the linter's
      // generic-unaware check reports this needed assertion as redundant.
      // eslint-disable-next-line @typescript-eslint/no-unnecessary-type-assertion
      {...(props as ButtonOwnProps)}
      variant={variant}
      aria-label={label}
      title={title ?? label}
      data-icon-only=""
      data-shape={shape}
    >
      <span aria-hidden="true" data-icon-glyph="">
        {icon}
      </span>
    </Button>
  );
}
