import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { expectNoA11yViolations } from '../../test/axe';
import { Alert } from './Alert';

describe('Alert', () => {
  it('renders a static message with a spoken tone and no live role by default', () => {
    const { container } = render(
      <Alert tone="warning" title="Storage almost full">
        You have used 95% of your storage.
      </Alert>,
    );
    const alert = container.firstElementChild;
    expect(alert).not.toHaveAttribute('role');
    expect(alert).toHaveAttribute('data-tone', 'warning');
    expect(alert).toHaveTextContent(
      'Warning: Storage almost full You have used 95% of your storage.',
    );
    expect(alert?.querySelector('svg')).toBeInTheDocument();
  });

  it('announces politely or assertively when asked', () => {
    const { rerender } = render(
      <Alert live="polite" tone="success">
        Saved
      </Alert>,
    );
    expect(screen.getByRole('status')).toHaveTextContent('Success: Saved');
    rerender(
      <Alert live="assertive" tone="danger" toneLabel="Problem">
        Payment failed
      </Alert>,
    );
    expect(screen.getByRole('alert')).toHaveTextContent('Problem: Payment failed');
  });

  it('dismisses, shows actions and supports custom or hidden icons', async () => {
    const user = userEvent.setup();
    const onDismiss = vi.fn();
    const { container, rerender } = render(
      <Alert
        onDismiss={onDismiss}
        dismissLabel="Close message"
        actions={<button type="button">Retry</button>}
        icon={<svg data-testid="custom" />}
      >
        Upload interrupted
      </Alert>,
    );
    expect(screen.getByTestId('custom')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Retry' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Close message' }));
    expect(onDismiss).toHaveBeenCalledOnce();
    rerender(
      <Alert icon={false} variant="solid">
        Plain
      </Alert>,
    );
    expect(container.querySelector('svg')).toBeNull();
    expect(container.firstElementChild).toHaveAttribute('data-variant', 'solid');
  });

  it('has no axe violations', async () => {
    const { container } = render(
      <Alert tone="danger" title="Could not save" live="assertive" onDismiss={() => undefined}>
        Check your connection.
      </Alert>,
    );
    await expectNoA11yViolations(container);
  });
});
