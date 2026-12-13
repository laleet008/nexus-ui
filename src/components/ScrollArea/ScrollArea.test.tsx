import { act, fireEvent, render, screen } from '@testing-library/react';
import { createRef } from 'react';
import { describe, expect, it } from 'vitest';
import { expectNoA11yViolations } from '../../test/axe';
import { ScrollArea } from './ScrollArea';

function setScrollMetrics(
  element: HTMLElement,
  metrics: Partial<
    Record<
      'scrollHeight' | 'clientHeight' | 'scrollTop' | 'scrollWidth' | 'clientWidth' | 'scrollLeft',
      number
    >
  >,
) {
  for (const [key, value] of Object.entries(metrics)) {
    Object.defineProperty(element, key, { configurable: true, value });
  }
}

describe('ScrollArea', () => {
  it('renders a named region that is not focusable without overflow', () => {
    const ref = createRef<HTMLDivElement>();
    const viewportRef = createRef<HTMLDivElement>();
    render(
      <ScrollArea ref={ref} viewportRef={viewportRef} label="Activity" maxHeight="10rem">
        <p>Short content</p>
      </ScrollArea>,
    );
    const region = screen.getByRole('region', { name: 'Activity' });
    expect(viewportRef.current).toBe(region);
    expect(region).not.toHaveAttribute('tabindex');
    expect(ref.current?.style.getPropertyValue('--nx-scroll-max')).toBe('10rem');
  });

  it('becomes focusable and shows edge shadows when content overflows vertically', () => {
    const viewportRef = createRef<HTMLDivElement>();
    const ref = createRef<HTMLDivElement>();
    render(
      <ScrollArea ref={ref} viewportRef={viewportRef} label="Log">
        <p>Long content</p>
      </ScrollArea>,
    );
    const viewport = viewportRef.current!;
    setScrollMetrics(viewport, { scrollHeight: 500, clientHeight: 100, scrollTop: 0 });
    fireEvent.scroll(viewport);
    expect(viewport).toHaveAttribute('tabindex', '0');
    expect(ref.current).toHaveAttribute('data-overflow-bottom');
    expect(ref.current).not.toHaveAttribute('data-overflow-top');

    setScrollMetrics(viewport, { scrollTop: 200 });
    fireEvent.scroll(viewport);
    expect(ref.current).toHaveAttribute('data-overflow-top');
    expect(ref.current).toHaveAttribute('data-overflow-bottom');

    setScrollMetrics(viewport, { scrollTop: 400 });
    fireEvent.scroll(viewport);
    expect(ref.current).toHaveAttribute('data-overflow-top');
    expect(ref.current).not.toHaveAttribute('data-overflow-bottom');
  });

  it('tracks horizontal overflow using the scroll magnitude (RTL safe)', () => {
    const viewportRef = createRef<HTMLDivElement>();
    const ref = createRef<HTMLDivElement>();
    render(
      <div dir="rtl">
        <ScrollArea ref={ref} viewportRef={viewportRef} label="Gallery" orientation="horizontal">
          <p>Wide content</p>
        </ScrollArea>
      </div>,
    );
    const viewport = viewportRef.current!;
    setScrollMetrics(viewport, { scrollWidth: 800, clientWidth: 200, scrollLeft: -300 });
    fireEvent.scroll(viewport);
    expect(ref.current).toHaveAttribute('data-overflow-start');
    expect(ref.current).toHaveAttribute('data-overflow-end');
    expect(ref.current).not.toHaveAttribute('data-overflow-top');
  });

  it('ignores the vertical axis when horizontal-only and keeps state stable', () => {
    const viewportRef = createRef<HTMLDivElement>();
    const ref = createRef<HTMLDivElement>();
    render(
      <ScrollArea
        ref={ref}
        viewportRef={viewportRef}
        label="Row"
        orientation="horizontal"
        shadows={false}
        scrollbar="auto"
      >
        <p>Content</p>
      </ScrollArea>,
    );
    const viewport = viewportRef.current!;
    setScrollMetrics(viewport, { scrollHeight: 500, clientHeight: 100 });
    act(() => {
      fireEvent.scroll(viewport);
      fireEvent.scroll(viewport);
    });
    expect(viewport).not.toHaveAttribute('tabindex');
    expect(ref.current).not.toHaveAttribute('data-shadows');
    expect(viewport).toHaveAttribute('data-scrollbar', 'auto');
  });

  it('has no axe violations', async () => {
    const { container } = render(
      <ScrollArea label="Terms" orientation="both">
        <p>Terms and conditions</p>
      </ScrollArea>,
    );
    await expectNoA11yViolations(container);
  });
});
