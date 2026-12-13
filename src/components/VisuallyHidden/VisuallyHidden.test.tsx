import { render, screen } from '@testing-library/react';
import { createRef } from 'react';
import { describe, expect, it } from 'vitest';
import { expectNoA11yViolations } from '../../test/axe';
import { VisuallyHidden } from './VisuallyHidden';

describe('VisuallyHidden', () => {
  it('keeps content in the accessibility tree', () => {
    render(
      <button type="button">
        <span aria-hidden="true">×</span>
        <VisuallyHidden>Close dialog</VisuallyHidden>
      </button>,
    );
    expect(screen.getByRole('button', { name: 'Close dialog' })).toBeInTheDocument();
  });

  it('renders a custom element, forwards refs and merges class names', () => {
    const ref = createRef<HTMLAnchorElement>();
    render(
      <VisuallyHidden as="a" href="#main" focusable ref={ref} className="extra">
        Skip to content
      </VisuallyHidden>,
    );
    const link = screen.getByRole('link', { name: 'Skip to content' });
    expect(ref.current).toBe(link);
    expect(link).toHaveClass('root', 'focusable', 'extra');
  });

  it('has no axe violations', async () => {
    const { container } = render(<VisuallyHidden>Hidden text</VisuallyHidden>);
    await expectNoA11yViolations(container);
  });
});
