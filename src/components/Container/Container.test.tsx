import { render, screen } from '@testing-library/react';
import { createRef } from 'react';
import { describe, expect, it } from 'vitest';
import { expectNoA11yViolations } from '../../test/axe';
import { Container } from './Container';

describe('Container', () => {
  it('defaults to a centered lg container with gutters', () => {
    const ref = createRef<HTMLDivElement>();
    render(<Container ref={ref} data-testid="c" />);
    const container = screen.getByTestId('c');
    expect(ref.current).toBe(container);
    expect(container).toHaveAttribute('data-size', 'lg');
    expect(container).toHaveAttribute('data-gutters');
    expect(container).toHaveAttribute('data-centered');
  });

  it('accepts size, gutter and alignment options', () => {
    render(<Container data-testid="c" size="sm" disableGutters centered={false} className="x" />);
    const container = screen.getByTestId('c');
    expect(container).toHaveAttribute('data-size', 'sm');
    expect(container).not.toHaveAttribute('data-gutters');
    expect(container).not.toHaveAttribute('data-centered');
    expect(container).toHaveClass('container', 'x');
  });

  it('renders landmarks through as', async () => {
    const { container } = render(
      <Container as="main">
        <h1>Page</h1>
      </Container>,
    );
    expect(screen.getByRole('main')).toBeInTheDocument();
    await expectNoA11yViolations(container);
  });
});
