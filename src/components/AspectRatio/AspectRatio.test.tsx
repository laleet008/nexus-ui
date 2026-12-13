import { render, screen } from '@testing-library/react';
import { createRef } from 'react';
import { describe, expect, it } from 'vitest';
import { expectNoA11yViolations } from '../../test/axe';
import { AspectRatio } from './AspectRatio';

describe('AspectRatio', () => {
  it('applies the ratio as a custom property and forwards refs', () => {
    const ref = createRef<HTMLDivElement>();
    render(<AspectRatio ref={ref} data-testid="ar" ratio={4 / 3} />);
    const box = screen.getByTestId('ar');
    expect(ref.current).toBe(box);
    expect(Number(box.style.getPropertyValue('--nx-aspect-ratio'))).toBeCloseTo(1.3333, 3);
    expect(box).toHaveAttribute('data-fit', 'cover');
  });

  it('defaults to 16:9 and falls back to square for invalid ratios', () => {
    const { rerender } = render(<AspectRatio data-testid="ar" />);
    expect(
      Number(screen.getByTestId('ar').style.getPropertyValue('--nx-aspect-ratio')),
    ).toBeCloseTo(16 / 9);
    rerender(<AspectRatio data-testid="ar" ratio={0} fit="contain" />);
    expect(screen.getByTestId('ar').style.getPropertyValue('--nx-aspect-ratio')).toBe('1');
    expect(screen.getByTestId('ar')).toHaveAttribute('data-fit', 'contain');
    rerender(<AspectRatio data-testid="ar" ratio={Number.NaN} />);
    expect(screen.getByTestId('ar').style.getPropertyValue('--nx-aspect-ratio')).toBe('1');
  });

  it('has no axe violations with media', async () => {
    const { container } = render(
      <AspectRatio ratio={1}>
        <img src="data:image/gif;base64,R0lGODlhAQABAAAAACw=" alt="Mountain lake at dawn" />
      </AspectRatio>,
    );
    expect(screen.getByRole('img', { name: 'Mountain lake at dawn' })).toBeInTheDocument();
    await expectNoA11yViolations(container);
  });
});
