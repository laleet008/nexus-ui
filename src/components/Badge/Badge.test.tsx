import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { expectNoA11yViolations } from '../../test/axe';
import { Badge } from './Badge';

describe('Badge', () => {
  it('renders text with tone, variant and size', () => {
    render(
      <Badge tone="success" variant="solid" size="sm" dot icon={<svg data-testid="icon" />}>
        Active
      </Badge>,
    );
    const badge = screen.getByText('Active');
    expect(badge).toHaveAttribute('data-tone', 'success');
    expect(badge).toHaveAttribute('data-variant', 'solid');
    expect(badge).toHaveAttribute('data-size', 'sm');
    expect(screen.getByTestId('icon').parentElement).toHaveAttribute('aria-hidden', 'true');
    expect(badge.querySelector('[aria-hidden="true"]')).toBeInTheDocument();
  });

  it('shows counts capped at max', () => {
    const { container, rerender } = render(<Badge count={7} />);
    expect(container).toHaveTextContent('7');
    rerender(<Badge count={250} label="250 unread messages" />);
    expect(screen.getByText('99+')).toHaveAttribute('aria-hidden', 'true');
    expect(screen.getByText('250 unread messages')).toBeInTheDocument();
    rerender(<Badge count={12} max={9} />);
    expect(screen.getByText('9+')).toHaveAttribute('data-count', '');
  });

  it('prefers children over count and renders nothing extra by default', () => {
    render(<Badge count={3}>Beta</Badge>);
    const badge = screen.getByText('Beta');
    expect(badge).not.toHaveAttribute('data-count');
    expect(badge).toHaveAttribute('data-tone', 'neutral');
  });

  it('has no axe violations', async () => {
    const { container } = render(
      <p>
        Status <Badge tone="warning">Pending</Badge>
      </p>,
    );
    await expectNoA11yViolations(container);
  });
});
