import { createContext, useContext } from 'react';

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'link';
export type ButtonSize = 'xs' | 'sm' | 'md' | 'lg';

export interface ButtonGroupContextValue {
  size?: ButtonSize | undefined;
  variant?: ButtonVariant | undefined;
  disabled?: boolean | undefined;
  /** Present when the group manages toggle selection. */
  selection?:
    | {
        isPressed: (value: string) => boolean;
        toggle: (value: string) => void;
      }
    | undefined;
}

export const ButtonGroupContext = createContext<ButtonGroupContextValue | null>(null);
ButtonGroupContext.displayName = 'ButtonGroupContext';

export function useButtonGroup(): ButtonGroupContextValue | null {
  return useContext(ButtonGroupContext);
}
