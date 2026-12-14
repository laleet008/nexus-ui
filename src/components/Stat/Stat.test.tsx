import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { expectNoA11yViolations } from '../../test/axe';
import { sparklinePoints, Sparkline } from './Sparkline';
import { Stat, StatGroup } from './Stat';

describe('sparklinePoints', () => {
  it('scales the series into the inset box, top for the highest value', () => {
    expect(sparklinePoints([0, 5, 10], 100, 40, 4)).toEqual([
      { x: 4, y: 36 },
      { x: 50, y: 20 },
      { x: 96, y: 4 },
    ]);
  });

  it('centres flat and single-point series and skips non-finite values', () => {
    expect(sparklinePoints([3, 3], 100, 40, 4).map((point) => point.y)).toEqual([20, 20]);
    expect(sparklinePoints([Number.NaN, 7], 100, 40, 4)).toEqual([{ x: 50, y: 20 }]);
    expect(sparklinePoints([], 100, 40, 4)).toEqual([]);
  });
});

describe('Sparkline', () => {
  it('draws a hidden line, area and end point', () => {
    const { container } = render(<Sparkline data={[1, 4, 2, 6]} area />);
    const svg = container.querySelector('svg');
    expect(svg).toHaveAttribute('aria-hidden', 'true');
    expect(container.querySelector('polyline')).toBeInTheDocument();
    expect(container.querySelector('polygon')).toBeInTheDocument();
    expect(container.querySelector('circle')).toBeInTheDocument();
  });

  it('draws only a point for one value', () => {
    const { container } = render(<Sparkline data={[5]} area />);
    expect(container.querySelector('polyline')).not.toBeInTheDocument();
    expect(container.querySelector('polygon')).not.toBeInTheDocument();
    expect(container.querySelector('circle')).toBeInTheDocument();
  });
});

describe('Stat', () => {
  it('is a description list with a compact formatted value', () => {
    const { container } = render(
      <Stat label="Revenue" value={4_200_000} locale="en-US" size="lg" />,
    );
    const list = container.querySelector('dl');
    expect(list).toHaveAttribute('data-size', 'lg');
    expect(screen.getByRole('term')).toHaveTextContent('Revenue');
    expect(screen.getByRole('definition')).toHaveTextContent('4.2M');
  });

  it('keeps non-numeric values as given and uses custom formats', () => {
    const { rerender } = render(<Stat label="Status" value="Healthy" />);
    expect(screen.getByRole('definition')).toHaveTextContent('Healthy');
    rerender(
      <Stat
        label="Spend"
        value={1234.5}
        locale="en-US"
        format={{ style: 'currency', currency: 'USD' }}
      />,
    );
    expect(screen.getByRole('definition')).toHaveTextContent('$1,234.50');
  });

  it('describes a rise as good news by default', () => {
    render(
      <Stat label="Revenue" value={10} delta={0.124} deltaLabel="vs last month" locale="en-US" />,
    );
    const delta = screen.getByText('vs last month').parentElement;
    expect(delta).toHaveAttribute('data-sentiment', 'positive');
    expect(delta).toHaveAttribute('data-direction', 'up');
    expect(delta).toHaveTextContent('Up 12.4% vs last month');
  });

  it('treats a rise as bad news when increases are not good', () => {
    render(<Stat label="Errors" value={10} delta={0.3} increaseIsGood={false} locale="en-US" />);
    const delta = screen.getAllByRole('definition')[1];
    expect(delta).toHaveAttribute('data-sentiment', 'negative');
    expect(delta).toHaveTextContent('Up 30%');
  });

  it('describes falls and no change, with translatable words', () => {
    const { rerender } = render(
      <Stat label="Churn" value={2} delta={-0.05} increaseIsGood={false} locale="en-US" />,
    );
    let delta = screen.getAllByRole('definition')[1];
    expect(delta).toHaveAttribute('data-sentiment', 'positive');
    expect(delta).toHaveTextContent('Down 5%');
    rerender(
      <Stat
        label="Churn"
        value={2}
        delta={0}
        locale="en-US"
        labels={{ unchanged: 'Unverändert' }}
      />,
    );
    delta = screen.getAllByRole('definition')[1];
    expect(delta).toHaveAttribute('data-sentiment', 'neutral');
    expect(delta).toHaveTextContent(/^Unverändert$/);
  });

  it('summarises the trend in words and draws a sparkline', () => {
    const { container } = render(
      <Stat label="Visitors" value={1200} trend={[800, Number.NaN, 650, 1200]} locale="en-US" />,
    );
    expect(screen.getByText('Trend from 800 to 1.2K, low 650, high 1.2K.')).toBeInTheDocument();
    expect(container.querySelector('svg polyline')).toBeInTheDocument();
  });

  it('skips the trend for fewer than two points', () => {
    const { container } = render(<Stat label="Visitors" value={1} trend={[4]} />);
    expect(container.querySelector('svg')).not.toBeInTheDocument();
  });

  it('shows an icon, help text and card variant', () => {
    const { container } = render(
      <Stat
        label="Uptime"
        value="99.98%"
        icon={<svg data-testid="icon" />}
        helpText="Last 30 days"
        variant="card"
      />,
    );
    expect(screen.getByTestId('icon').parentElement).toHaveAttribute('aria-hidden', 'true');
    expect(screen.getByText('Last 30 days')).toBeInTheDocument();
    expect(container.firstElementChild).toHaveAttribute('data-variant', 'card');
  });

  it('shows a busy skeleton while loading', () => {
    const { container } = render(
      <Stat
        label="Revenue"
        value={10}
        delta={0.1}
        loading
        labels={{ loading: 'Loading revenue' }}
      />,
    );
    expect(container.firstElementChild).toHaveAttribute('aria-busy', 'true');
    expect(screen.getByText('Loading revenue')).toBeInTheDocument();
    expect(screen.queryByText('10')).not.toBeInTheDocument();
  });

  it('becomes a group inside StatGroup', async () => {
    const { container } = render(
      <StatGroup aria-label="Key metrics" divided minItemWidth="10rem">
        <Stat label="Users" value={1284} locale="en-US" delta={0.02} trend={[1, 2, 3]} />
        <Stat label="Orders" value={93} locale="en-US" />
      </StatGroup>,
    );
    const lists = container.querySelectorAll('dl');
    expect(lists).toHaveLength(1);
    expect(lists[0]).toHaveAttribute('data-divided');
    expect(lists[0]?.getAttribute('style')).toContain('--nx-stat-min: 10rem');
    expect(screen.getAllByRole('term')).toHaveLength(2);
    await expectNoA11yViolations(container);
  });
});
