import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { expectNoA11yViolations } from '../../test/axe';
import { Carousel, CarouselSlide, type CarouselProps } from './Carousel';

function Slides(props: Partial<CarouselProps>) {
  return (
    <Carousel aria-label="Featured" {...props}>
      {['One', 'Two', 'Three', 'Four'].map((name) => (
        <CarouselSlide key={name}>
          <a href={`#${name}`}>{name}</a>
        </CarouselSlide>
      ))}
    </Carousel>
  );
}

function visibleLinks() {
  return screen.queryAllByRole('link').map((link) => link.textContent);
}

function mockReducedMotion(matches: boolean) {
  vi.spyOn(window, 'matchMedia').mockImplementation(
    (query: string) =>
      ({
        matches: matches && query.includes('reduce'),
        media: query,
        onchange: null,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(() => false),
      }) as unknown as MediaQueryList,
  );
}

afterEach(() => {
  vi.restoreAllMocks();
  vi.useRealTimers();
});

describe('Carousel', () => {
  it('exposes the carousel and slide roles with names', () => {
    render(<Slides />);
    const carousel = screen.getByRole('region', { name: 'Featured' });
    expect(carousel).toHaveAttribute('aria-roledescription', 'carousel');
    const slide = screen.getByRole('group', { name: '1 of 4' });
    expect(slide).toHaveAttribute('aria-roledescription', 'slide');
    expect(visibleLinks()).toEqual(['One']);
  });

  it('moves with previous and next and stops at the ends', async () => {
    const user = userEvent.setup();
    const onIndexChange = vi.fn();
    render(<Slides onIndexChange={onIndexChange} />);
    const previous = screen.getByRole('button', { name: 'Previous slide' });
    const next = screen.getByRole('button', { name: 'Next slide' });
    expect(previous).toBeDisabled();
    await user.click(next);
    expect(onIndexChange).toHaveBeenLastCalledWith(1);
    expect(visibleLinks()).toEqual(['Two']);
    await user.click(next);
    await user.click(next);
    expect(next).toBeDisabled();
    await user.click(previous);
    expect(visibleLinks()).toEqual(['Three']);
  });

  it('wraps around with loop', async () => {
    const user = userEvent.setup();
    render(<Slides loop />);
    await user.click(screen.getByRole('button', { name: 'Previous slide' }));
    expect(visibleLinks()).toEqual(['Four']);
    await user.click(screen.getByRole('button', { name: 'Next slide' }));
    expect(visibleLinks()).toEqual(['One']);
  });

  it('jumps with indicators and marks the current one', async () => {
    const user = userEvent.setup();
    render(<Slides />);
    const third = screen.getByRole('button', { name: 'Slide 3' });
    await user.click(third);
    expect(third).toHaveAttribute('aria-current', 'true');
    expect(screen.getByRole('button', { name: 'Slide 1' })).not.toHaveAttribute('aria-current');
    expect(visibleLinks()).toEqual(['Three']);
  });

  it('shows several slides per view and clamps the index', async () => {
    const user = userEvent.setup();
    render(<Slides slidesPerView={2} defaultIndex={9} />);
    expect(visibleLinks()).toEqual(['Three', 'Four']);
    expect(screen.getAllByRole('button', { name: /^Slide/ })).toHaveLength(3);
    await user.click(screen.getByRole('button', { name: 'Slide 1' }));
    expect(visibleLinks()).toEqual(['One', 'Two']);
  });

  it('is controlled through index', async () => {
    const user = userEvent.setup();
    const onIndexChange = vi.fn();
    const { rerender } = render(<Slides index={1} onIndexChange={onIndexChange} />);
    await user.click(screen.getByRole('button', { name: 'Next slide' }));
    expect(onIndexChange).toHaveBeenCalledWith(2);
    expect(visibleLinks()).toEqual(['Two']);
    rerender(<Slides index={2} onIndexChange={onIndexChange} />);
    expect(visibleLinks()).toEqual(['Three']);
  });

  it('changes slide on swipe, ignoring short drags', () => {
    const { container } = render(<Slides />);
    const viewport = container.querySelector('[aria-live]')?.parentElement;
    if (!viewport) throw new Error('viewport missing');
    fireEvent.pointerDown(viewport, { clientX: 200, pointerId: 1, pointerType: 'touch' });
    fireEvent.pointerUp(viewport, { clientX: 100, pointerId: 1, pointerType: 'touch' });
    expect(visibleLinks()).toEqual(['Two']);
    fireEvent.pointerDown(viewport, { clientX: 100, pointerId: 2, pointerType: 'touch' });
    fireEvent.pointerUp(viewport, { clientX: 120, pointerId: 2, pointerType: 'touch' });
    expect(visibleLinks()).toEqual(['Two']);
    fireEvent.pointerDown(viewport, { clientX: 100, pointerId: 3, pointerType: 'touch' });
    fireEvent.pointerCancel(viewport, { pointerId: 3 });
    fireEvent.pointerUp(viewport, { clientX: 300, pointerId: 3, pointerType: 'touch' });
    expect(visibleLinks()).toEqual(['Two']);
    fireEvent.pointerDown(viewport, {
      clientX: 100,
      pointerId: 4,
      pointerType: 'mouse',
      button: 2,
    });
    fireEvent.pointerUp(viewport, { clientX: 300, pointerId: 4, pointerType: 'mouse' });
    expect(visibleLinks()).toEqual(['Two']);
    fireEvent.pointerDown(viewport, {
      clientX: 100,
      pointerId: 5,
      pointerType: 'mouse',
      button: 0,
    });
    fireEvent.pointerUp(viewport, { clientX: 300, pointerId: 5, pointerType: 'mouse' });
    expect(visibleLinks()).toEqual(['One']);
  });

  it('autoplays, pauses on focus and hover, and can be stopped', () => {
    vi.useFakeTimers();
    render(<Slides autoplay={1000} />);
    const live = screen.getByRole('group', { name: '1 of 4' }).parentElement;
    expect(live).toHaveAttribute('aria-live', 'off');
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(visibleLinks()).toEqual(['Two']);

    const carousel = screen.getByRole('region', { name: 'Featured' });
    fireEvent.pointerEnter(carousel, { pointerType: 'mouse' });
    act(() => {
      vi.advanceTimersByTime(3000);
    });
    expect(visibleLinks()).toEqual(['Two']);
    fireEvent.pointerLeave(carousel);

    const toggle = screen.getByRole('button', { name: 'Stop automatic slide show' });
    act(() => {
      toggle.focus();
    });
    expect(live).toHaveAttribute('aria-live', 'polite');
    act(() => {
      vi.advanceTimersByTime(3000);
    });
    expect(visibleLinks()).toEqual(['Two']);

    fireEvent.click(toggle);
    expect(screen.getByRole('button', { name: 'Start automatic slide show' })).toBe(toggle);
    act(() => {
      toggle.blur();
    });
    act(() => {
      vi.advanceTimersByTime(3000);
    });
    expect(visibleLinks()).toEqual(['Two']);

    fireEvent.click(toggle);
    act(() => {
      toggle.blur();
    });
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(visibleLinks()).toEqual(['Three']);
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(visibleLinks()).toEqual(['One']);
  });

  it('starts paused with reduced motion', () => {
    mockReducedMotion(true);
    vi.useFakeTimers();
    render(<Slides autoplay />);
    expect(screen.getByRole('button', { name: 'Start automatic slide show' })).toBeInTheDocument();
    act(() => {
      vi.advanceTimersByTime(10_000);
    });
    expect(visibleLinks()).toEqual(['One']);
  });

  it('hides controls and indicators on request, and with a single slide', () => {
    const { rerender } = render(<Slides showControls={false} showIndicators={false} />);
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
    rerender(
      <Carousel aria-label="Single" labels={{ slide: (position) => `Bild ${String(position)}` }}>
        <CarouselSlide>Only</CarouselSlide>
      </Carousel>,
    );
    expect(screen.getByRole('group', { name: 'Bild 1' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Next slide' })).toBeDisabled();
    expect(screen.queryByRole('button', { name: /^Slide/ })).not.toBeInTheDocument();
  });

  it('throws when a slide is used outside a carousel', () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    expect(() => render(<CarouselSlide>Lost</CarouselSlide>)).toThrow(/inside <Carousel>/);
  });

  it('has no axe violations', async () => {
    const { container } = render(<Slides autoplay slidesPerView={2} />);
    await expectNoA11yViolations(container);
  });
});
