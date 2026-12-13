import { render, screen } from '@testing-library/react';
import { createRef } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { expectNoA11yViolations } from '../../test/axe';
import { Kbd } from './Kbd';

describe('Kbd', () => {
  it('renders a single key from children and forwards refs', () => {
    const ref = createRef<HTMLElement>();
    render(<Kbd ref={ref}>Esc</Kbd>);
    const key = screen.getByText('Esc');
    expect(key.tagName).toBe('KBD');
    expect(ref.current).toBe(key);
    expect(key).toHaveAttribute('data-size', 'md');
  });

  it('renders a shortcut as nested kbd elements with spoken names for symbols', () => {
    const { container } = render(<Kbd keys={['mod', 'shift', 'k']} size="sm" />);
    const outer = container.firstElementChild;
    expect(outer?.tagName).toBe('KBD');
    const caps = outer?.querySelectorAll('kbd') ?? [];
    expect(caps).toHaveLength(3);
    expect(screen.getByTitle('Control')).toHaveTextContent('Ctrl');
    expect(screen.getByTitle('Shift')).toHaveTextContent('⇧');
    expect(screen.getByText('K')).toHaveAttribute('data-size', 'sm');
    expect(container.querySelectorAll('[aria-hidden="true"]')).toHaveLength(2);
  });

  it('shows Command for mod on Apple platforms', () => {
    vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue('Mozilla/5.0 (Macintosh)');
    render(<Kbd keys={['mod', 'c']} />);
    expect(screen.getByTitle('Command')).toHaveTextContent('⌘');
  });

  it('keeps multi-character unknown keys as typed and supports a custom separator', () => {
    render(<Kbd keys={['F5', 'PageDown']} separator="then" />);
    expect(screen.getByText('F5')).toBeInTheDocument();
    expect(screen.getByText('PageDown')).toBeInTheDocument();
    expect(screen.getByText('then')).toBeInTheDocument();
  });

  it('has no axe violations', async () => {
    const { container } = render(
      <p>
        Press <Kbd keys={['ctrl', 'enter']} /> to send.
      </p>,
    );
    await expectNoA11yViolations(container);
  });
});
