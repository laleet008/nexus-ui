import { render, screen } from '@testing-library/react';
import { createRef } from 'react';
import { describe, expect, it } from 'vitest';
import { expectNoA11yViolations } from '../../test/axe';
import { Heading, Text } from './Typography';

describe('Heading', () => {
  it('renders the element for its level with a matching default size', () => {
    render(<Heading level={3}>Billing</Heading>);
    const heading = screen.getByRole('heading', { level: 3, name: 'Billing' });
    expect(heading.tagName).toBe('H3');
    expect(heading).toHaveAttribute('data-size', '2xl');
    expect(heading).toHaveAttribute('data-weight', 'semibold');
  });

  it('keeps semantics when the visual size is overridden', () => {
    render(
      <Heading level={1} size="lg" tone="muted" align="center">
        Small h1
      </Heading>,
    );
    const heading = screen.getByRole('heading', { level: 1 });
    expect(heading).toHaveAttribute('data-size', 'lg');
    expect(heading).toHaveAttribute('data-tone', 'muted');
    expect(heading).toHaveAttribute('data-align', 'center');
  });

  it('defaults to level 2 and supports a custom element', () => {
    const { rerender } = render(<Heading>Default</Heading>);
    expect(screen.getByRole('heading', { level: 2 })).toBeInTheDocument();
    rerender(
      <Heading as="div" role="heading" aria-level={2}>
        Div heading
      </Heading>,
    );
    expect(screen.getByRole('heading', { name: 'Div heading' }).tagName).toBe('DIV');
  });
});

describe('Text', () => {
  it('renders a paragraph with size, weight and tone data attributes', () => {
    const ref = createRef<HTMLParagraphElement>();
    render(
      <Text ref={ref} size="sm" weight="medium" tone="danger">
        Payment failed
      </Text>,
    );
    const text = screen.getByText('Payment failed');
    expect(ref.current).toBe(text);
    expect(text.tagName).toBe('P');
    expect(text).toHaveAttribute('data-size', 'sm');
    expect(text).toHaveAttribute('data-weight', 'medium');
    expect(text).toHaveAttribute('data-tone', 'danger');
  });

  it('truncates to a single line or clamps to several lines', () => {
    const { rerender } = render(<Text truncate>Long text</Text>);
    expect(screen.getByText('Long text')).toHaveAttribute('data-truncate', 'line');
    rerender(<Text truncate={1}>Long text</Text>);
    expect(screen.getByText('Long text')).toHaveAttribute('data-truncate', 'line');
    rerender(
      <Text truncate={3} style={{ color: 'inherit' }}>
        Long text
      </Text>,
    );
    const clamped = screen.getByText('Long text');
    expect(clamped).toHaveAttribute('data-truncate', 'lines');
    expect(clamped.style.getPropertyValue('--nx-text-lines')).toBe('3');
    expect(clamped.style.color).toBe('inherit');
    rerender(<Text truncate={false}>Long text</Text>);
    expect(screen.getByText('Long text')).not.toHaveAttribute('data-truncate');
  });

  it('renders inline elements and monospace text', () => {
    render(
      <Text as="span" mono className="custom">
        INV-2048
      </Text>,
    );
    const span = screen.getByText('INV-2048');
    expect(span.tagName).toBe('SPAN');
    expect(span).toHaveClass('text', 'mono', 'custom');
  });

  it('has no axe violations', async () => {
    const { container } = render(
      <article>
        <Heading level={1}>Title</Heading>
        <Text>Body copy</Text>
      </article>,
    );
    await expectNoA11yViolations(container);
  });
});
