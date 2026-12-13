import { render, screen } from '@testing-library/react';
import { createRef } from 'react';
import { describe, expect, it } from 'vitest';
import { expectNoA11yViolations } from '../../test/axe';
import { Grid, GridItem } from './Grid';

describe('Grid', () => {
  it('sets column and gap variables and forwards refs', () => {
    const ref = createRef<HTMLDivElement>();
    render(<Grid ref={ref} data-testid="grid" columns={3} gap="6" />);
    const grid = screen.getByTestId('grid');
    expect(ref.current).toBe(grid);
    expect(grid.style.getPropertyValue('--nx-grid-columns-base')).toBe('repeat(3, minmax(0, 1fr))');
    expect(grid.style.getPropertyValue('--nx-grid-gap-base')).toBe('var(--nx-space-6)');
  });

  it('supports responsive columns', () => {
    render(<Grid data-testid="grid" columns={{ base: 1, md: 2, xl: 4 }} />);
    const { style } = screen.getByTestId('grid');
    expect(style.getPropertyValue('--nx-grid-columns-base')).toBe('repeat(1, minmax(0, 1fr))');
    expect(style.getPropertyValue('--nx-grid-columns-md')).toBe('repeat(2, minmax(0, 1fr))');
    expect(style.getPropertyValue('--nx-grid-columns-xl')).toBe('repeat(4, minmax(0, 1fr))');
  });

  it('uses fluid auto-fit columns when minChildWidth is set', () => {
    render(
      <Grid
        data-testid="grid"
        minChildWidth="14rem"
        rowGap="2"
        columnGap="8"
        alignItems="center"
      />,
    );
    const grid = screen.getByTestId('grid');
    expect(grid).toHaveAttribute('data-fluid');
    expect(grid.style.getPropertyValue('--nx-grid-min')).toBe('min(14rem, 100%)');
    expect(grid.style.getPropertyValue('--nx-grid-columns-base')).toBe('');
    expect(grid.style.rowGap).toBe('var(--nx-space-2)');
    expect(grid.style.columnGap).toBe('var(--nx-space-8)');
    expect(grid.style.alignItems).toBe('center');
  });

  it('lets items span columns and rows', () => {
    render(
      <Grid columns={4}>
        <GridItem data-testid="wide" colSpan={{ base: 'full', md: 2 }} rowSpan={2} />
        <GridItem data-testid="plain" as="section" aria-label="Plain" />
      </Grid>,
    );
    const wide = screen.getByTestId('wide');
    expect(wide.style.getPropertyValue('--nx-grid-span-base')).toBe('1 / -1');
    expect(wide.style.getPropertyValue('--nx-grid-span-md')).toBe('span 2');
    expect(wide.style.gridRow).toBe('span 2');
    expect(screen.getByTestId('plain').tagName).toBe('SECTION');
  });

  it('has no axe violations', async () => {
    const { container } = render(
      <Grid as="ul" columns={2}>
        <GridItem as="li">One</GridItem>
        <GridItem as="li">Two</GridItem>
      </Grid>,
    );
    await expectNoA11yViolations(container);
  });
});
