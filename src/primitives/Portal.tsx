import { useSyncExternalStore, type ReactNode } from 'react';
import { createPortal } from 'react-dom';

const subscribe = () => () => {};

/** True after hydration on the client, false during server rendering. */
export function useIsClient(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
}

export interface PortalProps {
  children: ReactNode;
  /** Element to render into. Defaults to document.body. */
  container?: Element | null | undefined;
  /** Render in place instead of portalling (useful for tests and inline demos). */
  disabled?: boolean | undefined;
}

/** Renders children into document.body (or a container) so overlays escape clipping. */
export function Portal({ children, container, disabled = false }: PortalProps) {
  const isClient = useIsClient();
  if (disabled) return <>{children}</>;
  if (!isClient) return null;
  return createPortal(children, container ?? document.body);
}
