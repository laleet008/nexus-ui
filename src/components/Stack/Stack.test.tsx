import { render, screen } from '@testing-library/react';
import { createRef } from 'react';
import { describe, expect, it } from 'vitest';
import { expectNoA11yViolations } from '../../test/axe';
import { HStack, Stack, VStack } from './Stack';

describe('Stack', () => {
  it('defaults to a column with the base gap and forwards refs', () => {
    const ref = createRef<HTMLDivElement>();
    render(
      <Stack ref={ref} data-testid="stack">
        <span>a</span>
      </Stack>,
    );
    const stack = screen.getByTestId('stack');
    expect(ref.current).toBe(stack);
    expect(stack.style.getPropertyValue('--nx-stack-direction-base')).toBe('column');
    expect(stack.style.getPropertyValue('--nx-stack-gap-base')).toBe('var(--nx-space-3)');
  });

  it('writes responsive direction and gap variables per breakpoint', () => {
    render(
      <Stack
        data-testid="stack"
        direction={{ base: 'column', md: 'row' }}
        gap={{ base: '2', lg: '6' }}
      />,
    );
    const { style } = screen.getByTestId('stack');
    expect(style.getPropertyValue('--nx-stack-direction-base')).toBe('column');
    expect(style.getPropertyValue('--nx-stack-direction-md')).toBe('row');
    expect(style.getPropertyValue('--nx-stack-direction-sm')).toBe('');
    expect(style.getPropertyValue('--nx-stack-gap-lg')).toBe('var(--nx-space-6)');
  });

  it('maps alignment, wrapping and dividers', () => {
    const { rerender } = render(
      <Stack data-testid="stack" align="center" justify="between" wrap dividers inline />,
    );
    const stack = screen.getByTestId('stack');
    expect(stack.style.alignItems).toBe('center');
    expect(stack.style.justifyContent).toBe('space-between');
    expect(stack).toHaveAttribute('data-wrap');
    expect(stack).toHaveAttribute('data-inline');
    expect(stack).toHaveAttribute('data-dividers', 'horizontal');
    rerender(<Stack data-testid="stack" direction={{ md: 'row' }} dividers />);
    expect(screen.getByTestId('stack')).toHaveAttribute('data-dividers', 'horizontal');
    rerender(<Stack data-testid="stack" direction="row-reverse" dividers />);
    expect(screen.getByTestId('stack')).toHaveAttribute('data-dividers', 'vertical');
  });

  it('provides HStack and VStack shortcuts', () => {
    render(
      <>
        <HStack data-testid="h" />
        <HStack data-testid="h2" align="end" />
        <VStack data-testid="v" as="ul" />
      </>,
    );
    expect(screen.getByTestId('h').style.getPropertyValue('--nx-stack-direction-base')).toBe('row');
    expect(screen.getByTestId('h').style.alignItems).toBe('center');
    expect(screen.getByTestId('h2').style.alignItems).toBe('flex-end');
    expect(screen.getByTestId('v').tagName).toBe('UL');
  });

  it('has no axe violations as a list', async () => {
    const { container } = render(
      <Stack as="ul" gap="2">
        <li>One</li>
        <li>Two</li>
      </Stack>,
    );
    await expectNoA11yViolations(container);
  });
});
