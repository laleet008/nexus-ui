import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { expectNoA11yViolations } from '../../test/axe';
import { Skeleton, SkeletonGroup, SkeletonText } from './Skeleton';

describe('Skeleton', () => {
  it('is decorative and accepts sizes as numbers or lengths', () => {
    const { container } = render(
      <>
        <Skeleton variant="circle" width={40} height={40} />
        <Skeleton variant="rect" width="50%" animation="pulse" style={{ opacity: 0.5 }} />
      </>,
    );
    const [circle, rect] = Array.from(container.children);
    expect(circle).toHaveAttribute('aria-hidden', 'true');
    expect(circle).toHaveStyle({ inlineSize: '40px', blockSize: '40px' });
    expect(rect).toHaveStyle({ inlineSize: '50%', opacity: '0.5' });
    expect(rect).toHaveAttribute('data-animation', 'pulse');
  });

  it('renders paragraph lines with a shorter last line', () => {
    const { container } = render(<SkeletonText lines={4} width={300} animation="none" />);
    const wrapper = container.firstElementChild;
    expect(wrapper).toHaveStyle({ inlineSize: '300px' });
    const lines = wrapper?.children ?? [];
    expect(lines).toHaveLength(4);
    expect(lines[3]).toHaveStyle({ inlineSize: '60%' });
    expect(lines[0]).toHaveStyle({ inlineSize: '100%' });
    const single = render(<SkeletonText lines={1} />).container.firstElementChild;
    expect(single?.firstElementChild).toHaveStyle({ inlineSize: '100%' });
  });

  it('marks a group busy with a spoken label, then shows the content', () => {
    const { container, rerender } = render(
      <SkeletonGroup label="Loading profile" content={<p>Ana Lima</p>}>
        <Skeleton variant="circle" />
        <SkeletonText lines={2} />
      </SkeletonGroup>,
    );
    const group = container.firstElementChild;
    expect(group).toHaveAttribute('aria-busy', 'true');
    expect(screen.getByText('Loading profile')).toBeInTheDocument();
    rerender(
      <SkeletonGroup loading={false} label="Loading profile" content={<p>Ana Lima</p>}>
        <Skeleton />
      </SkeletonGroup>,
    );
    expect(group).not.toHaveAttribute('aria-busy');
    expect(screen.getByText('Ana Lima')).toBeInTheDocument();
    expect(screen.queryByText('Loading profile')).not.toBeInTheDocument();
  });

  it('has no axe violations', async () => {
    const { container } = render(
      <SkeletonGroup>
        <SkeletonText />
      </SkeletonGroup>,
    );
    await expectNoA11yViolations(container);
  });
});
