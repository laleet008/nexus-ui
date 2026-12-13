import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { CloseIcon, EditIcon } from '../../icons';
import { expectNoA11yViolations } from '../../test/axe';
import { IconButton } from './IconButton';

describe('IconButton', () => {
  it('uses the label as accessible name and tooltip', () => {
    const ref = createRef<HTMLButtonElement>();
    render(<IconButton ref={ref} label="Close dialog" icon={<CloseIcon />} />);
    const button = screen.getByRole('button', { name: 'Close dialog' });
    expect(ref.current).toBe(button);
    expect(button).toHaveAttribute('title', 'Close dialog');
    expect(button).toHaveAttribute('data-icon-only');
    expect(button).toHaveAttribute('data-shape', 'square');
    expect(button).toHaveAttribute('data-variant', 'ghost');
  });

  it('allows a custom title, shape, variant and size', () => {
    render(
      <IconButton
        label="Edit"
        title="Edit (E)"
        icon={<EditIcon />}
        shape="circle"
        variant="primary"
        size="sm"
      />,
    );
    const button = screen.getByRole('button', { name: 'Edit' });
    expect(button).toHaveAttribute('title', 'Edit (E)');
    expect(button).toHaveAttribute('data-shape', 'circle');
    expect(button).toHaveAttribute('data-variant', 'primary');
    expect(button).toHaveAttribute('data-size', 'sm');
  });

  it('handles clicks and loading', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    const { rerender } = render(<IconButton label="Edit" icon={<EditIcon />} onClick={onClick} />);
    await user.click(screen.getByRole('button', { name: 'Edit' }));
    expect(onClick).toHaveBeenCalledTimes(1);
    rerender(<IconButton label="Edit" icon={<EditIcon />} onClick={onClick} loading />);
    await user.click(screen.getByRole('button', { name: 'Edit' }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('has no axe violations', async () => {
    const { container } = render(<IconButton label="Delete row" icon={<CloseIcon />} />);
    await expectNoA11yViolations(container);
  });
});
