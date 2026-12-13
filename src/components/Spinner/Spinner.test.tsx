import { render, screen } from '@testing-library/react';
import { createRef } from 'react';
import { describe, expect, it } from 'vitest';
import { expectNoA11yViolations } from '../../test/axe';
import { Spinner } from './Spinner';

describe('Spinner', () => {
  it('announces a polite status with the default label', () => {
    const ref = createRef<HTMLSpanElement>();
    render(<Spinner ref={ref} />);
    const status = screen.getByRole('status');
    expect(ref.current).toBe(status);
    expect(status).toHaveTextContent('Loading');
    expect(status).toHaveAttribute('data-size', 'md');
    expect(status).toHaveAttribute('data-tone', 'accent');
  });

  it('uses a custom label, size and tone', () => {
    render(<Spinner label="Saving draft" size="xl" tone="muted" />);
    const status = screen.getByRole('status');
    expect(status).toHaveTextContent('Saving draft');
    expect(status).toHaveAttribute('data-size', 'xl');
    expect(status).toHaveAttribute('data-tone', 'muted');
  });

  it('can be decorative', () => {
    const { container } = render(<Spinner decorative tone="current" />);
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
    expect(container.firstElementChild).toHaveAttribute('aria-hidden', 'true');
  });

  it('has no axe violations', async () => {
    const { container } = render(<Spinner />);
    await expectNoA11yViolations(container);
  });
});
