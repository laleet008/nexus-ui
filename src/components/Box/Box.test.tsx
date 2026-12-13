import { render, screen } from '@testing-library/react';
import { createRef } from 'react';
import { describe, expect, it } from 'vitest';
import { expectNoA11yViolations } from '../../test/axe';
import { Box, boxStyles } from './Box';

describe('Box', () => {
  it('renders a div by default and forwards refs and native attributes', () => {
    const ref = createRef<HTMLDivElement>();
    render(
      <Box ref={ref} data-testid="box" id="panel" className="custom">
        content
      </Box>,
    );
    const box = screen.getByTestId('box');
    expect(ref.current).toBe(box);
    expect(box.tagName).toBe('DIV');
    expect(box).toHaveAttribute('id', 'panel');
    expect(box).toHaveClass('box', 'custom');
  });

  it('maps token props to inline styles', () => {
    render(
      <Box
        data-testid="box"
        padding="4"
        paddingInline="6"
        paddingBlock="2"
        margin="1"
        marginInline="3"
        marginBlock="8"
        background="subtle"
        radius="lg"
        shadow="md"
        border
        style={{ inlineSize: '10rem' }}
      />,
    );
    const { style } = screen.getByTestId('box');
    expect(style.padding).toBe('var(--nx-space-4)');
    expect(style.paddingInline).toBe('var(--nx-space-6)');
    expect(style.paddingBlock).toBe('var(--nx-space-2)');
    expect(style.margin).toBe('var(--nx-space-1)');
    expect(style.marginInline).toBe('var(--nx-space-3)');
    expect(style.marginBlock).toBe('var(--nx-space-8)');
    expect(style.backgroundColor).toBe('var(--nx-color-bg-subtle)');
    expect(style.borderRadius).toBe('var(--nx-radius-lg)');
    expect(style.boxShadow).toBe('var(--nx-shadow-md)');
    expect(style.inlineSize).toBe('10rem');
  });

  it('supports border tones', () => {
    expect(boxStyles({ border: 'strong' }).border).toContain('--nx-color-border-strong');
    expect(boxStyles({ border: 'subtle' }).border).toContain('--nx-color-border-subtle');
    expect(boxStyles({ border: false })).toEqual({});
  });

  it('renders semantic elements via as', () => {
    render(
      <Box as="section" aria-label="Summary">
        text
      </Box>,
    );
    expect(screen.getByRole('region', { name: 'Summary' }).tagName).toBe('SECTION');
  });

  it('has no axe violations', async () => {
    const { container } = render(
      <Box as="aside" aria-label="Notes" padding="4" background="info" radius="md">
        Note
      </Box>,
    );
    await expectNoA11yViolations(container);
  });
});
