import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { expectNoA11yViolations } from '../../test/axe';
import { Progress, ProgressCircle } from './Progress';

describe('Progress', () => {
  it('exposes value, range and text, named by its label', () => {
    render(<Progress label="Uploading report.pdf" value={42} showValue />);
    const bar = screen.getByRole('progressbar', { name: 'Uploading report.pdf' });
    expect(bar).toHaveAttribute('aria-valuenow', '42');
    expect(bar).toHaveAttribute('aria-valuemin', '0');
    expect(bar).toHaveAttribute('aria-valuemax', '100');
    expect(bar).toHaveAttribute('aria-valuetext', '42%');
    expect(screen.getByText('42%')).toHaveAttribute('aria-hidden', 'true');
    expect(bar.firstElementChild).toHaveStyle({ '--nx-progress-percent': '42%' });
  });

  it('clamps values and supports custom ranges and formats', () => {
    render(
      <Progress
        aria-label="Steps"
        value={12}
        min={0}
        max={8}
        formatValue={(value, percent) => `${String(value)} of 8 (${String(percent)}%)`}
      />,
    );
    const bar = screen.getByRole('progressbar', { name: 'Steps' });
    expect(bar).toHaveAttribute('aria-valuenow', '8');
    expect(bar).toHaveAttribute('aria-valuetext', '8 of 8 (100%)');
  });

  it('is indeterminate without a value', () => {
    render(<Progress label="Preparing export" showValue />);
    const bar = screen.getByRole('progressbar', { name: 'Preparing export' });
    expect(bar).not.toHaveAttribute('aria-valuenow');
    expect(bar).not.toHaveAttribute('aria-valuetext');
    expect(bar).toHaveAttribute('data-indeterminate', 'true');
  });

  it('treats an empty range as zero', () => {
    render(<Progress aria-label="Empty" value={5} min={5} max={5} tone="success" size="lg" />);
    expect(screen.getByRole('progressbar').firstElementChild).toHaveStyle({
      '--nx-progress-percent': '0%',
    });
  });

  it('has no axe violations', async () => {
    const { container } = render(<Progress label="Storage" value={70} showValue tone="warning" />);
    await expectNoA11yViolations(container);
  });
});

describe('ProgressCircle', () => {
  it('draws the arc from the value and names itself by the label', () => {
    render(<ProgressCircle label="Syncing" value={25} showValue />);
    const circle = screen.getByRole('progressbar', { name: 'Syncing' });
    expect(circle).toHaveAttribute('aria-valuenow', '25');
    const fill = circle.querySelectorAll('circle')[1];
    const circumference = 2 * Math.PI * 20;
    expect(Number(fill?.getAttribute('stroke-dashoffset'))).toBeCloseTo(circumference * 0.75);
    expect(screen.getByText('25%')).toBeInTheDocument();
  });

  it('spins when indeterminate', () => {
    render(<ProgressCircle aria-label="Loading" size="sm" />);
    const circle = screen.getByRole('progressbar', { name: 'Loading' });
    expect(circle).toHaveAttribute('data-indeterminate', 'true');
    expect(circle).not.toHaveAttribute('aria-valuenow');
  });

  it('has no axe violations', async () => {
    const { container } = render(<ProgressCircle label="Upload" value={60} showValue size="lg" />);
    await expectNoA11yViolations(container);
  });
});
