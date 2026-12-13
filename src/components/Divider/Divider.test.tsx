import { render, screen } from '@testing-library/react';
import { createRef } from 'react';
import { describe, expect, it } from 'vitest';
import { expectNoA11yViolations } from '../../test/axe';
import { Divider } from './Divider';

describe('Divider', () => {
  it('renders a horizontal separator by default', () => {
    const ref = createRef<HTMLDivElement>();
    render(<Divider ref={ref} />);
    const separator = screen.getByRole('separator');
    expect(ref.current).toBe(separator);
    expect(separator).not.toHaveAttribute('aria-orientation');
    expect(separator).toHaveAttribute('data-orientation', 'horizontal');
    expect(separator.style.getPropertyValue('--nx-divider-spacing')).toBe('var(--nx-space-4)');
  });

  it('exposes vertical orientation and variant', () => {
    render(<Divider orientation="vertical" variant="dashed" spacing="2" />);
    const separator = screen.getByRole('separator');
    expect(separator).toHaveAttribute('aria-orientation', 'vertical');
    expect(separator).toHaveAttribute('data-variant', 'dashed');
    expect(separator.style.getPropertyValue('--nx-divider-spacing')).toBe('var(--nx-space-2)');
  });

  it('hides decorative dividers from assistive technology', () => {
    render(<Divider decorative data-testid="d" />);
    expect(screen.queryByRole('separator')).not.toBeInTheDocument();
    expect(screen.getByTestId('d')).toHaveAttribute('role', 'none');
  });

  it('reads a label as plain text with decorative lines', () => {
    const { container } = render(<Divider label="or" labelPosition="start" />);
    expect(screen.getByText('or')).toBeInTheDocument();
    expect(container.querySelectorAll('[aria-hidden="true"]')).toHaveLength(2);
    expect(container.firstElementChild).toHaveAttribute('data-position', 'start');
  });

  it('ignores the label for vertical dividers', () => {
    render(<Divider orientation="vertical" label="ignored" />);
    expect(screen.queryByText('ignored')).not.toBeInTheDocument();
    expect(screen.getByRole('separator')).toBeInTheDocument();
  });

  it('has no axe violations', async () => {
    const { container } = render(
      <div>
        <p>Above</p>
        <Divider />
        <Divider label="or" />
        <p>Below</p>
      </div>,
    );
    await expectNoA11yViolations(container);
  });
});
