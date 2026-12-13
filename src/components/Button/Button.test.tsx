import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { PlusIcon } from '../../icons';
import { expectNoA11yViolations } from '../../test/axe';
import { Button } from './Button';

describe('Button', () => {
  it('renders a native button with type="button" and default styling hooks', () => {
    const ref = createRef<HTMLButtonElement>();
    render(<Button ref={ref}>Save</Button>);
    const button = screen.getByRole('button', { name: 'Save' });
    expect(ref.current).toBe(button);
    expect(button).toHaveAttribute('type', 'button');
    expect(button).toHaveAttribute('data-variant', 'secondary');
    expect(button).toHaveAttribute('data-size', 'md');
  });

  it('allows a submit type and other native attributes', () => {
    render(
      <form aria-label="f">
        <Button type="submit" name="intent" value="save" form="f">
          Submit
        </Button>
      </form>,
    );
    const button = screen.getByRole('button', { name: 'Submit' });
    expect(button).toHaveAttribute('type', 'submit');
    expect(button).toHaveAttribute('name', 'intent');
  });

  it('calls onClick on mouse, Enter and Space', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Go</Button>);
    const button = screen.getByRole('button', { name: 'Go' });
    await user.click(button);
    button.focus();
    await user.keyboard('{Enter}');
    await user.keyboard(' ');
    expect(onClick).toHaveBeenCalledTimes(3);
  });

  it('is natively disabled and does not fire clicks', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(
      <Button disabled onClick={onClick}>
        Delete
      </Button>,
    );
    const button = screen.getByRole('button', { name: 'Delete' });
    expect(button).toBeDisabled();
    await user.click(button);
    expect(onClick).not.toHaveBeenCalled();
  });

  it('stays focusable while loading, announces busy state and blocks clicks', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(
      <Button loading onClick={onClick}>
        Save changes
      </Button>,
    );
    const button = screen.getByRole('button', { name: 'Save changes' });
    expect(button).not.toBeDisabled();
    expect(button).toHaveAttribute('aria-disabled', 'true');
    expect(button).toHaveAttribute('aria-busy', 'true');
    await user.tab();
    expect(button).toHaveFocus();
    await user.click(button);
    await user.keyboard('{Enter}');
    expect(onClick).not.toHaveBeenCalled();
  });

  it('shows loading text instead of the label when provided', () => {
    render(
      <Button loading loadingText="Saving…">
        Save
      </Button>,
    );
    expect(screen.getByRole('button', { name: 'Saving…' })).toBeInTheDocument();
  });

  it('renders icons and hides the start icon while loading', () => {
    const { rerender } = render(
      <Button startIcon={<PlusIcon data-testid="start" />} endIcon={<PlusIcon data-testid="end" />}>
        Add
      </Button>,
    );
    expect(screen.getByTestId('start')).toBeInTheDocument();
    expect(screen.getByTestId('end')).toBeInTheDocument();
    rerender(
      <Button loading startIcon={<PlusIcon data-testid="start" />} size="lg">
        Add
      </Button>,
    );
    expect(screen.queryByTestId('start')).not.toBeInTheDocument();
  });

  it('renders as a link and blocks navigation when disabled', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    const { rerender } = render(
      <Button as="a" href="/new" variant="primary" fullWidth onClick={onClick}>
        New invoice
      </Button>,
    );
    const link = screen.getByRole('link', { name: 'New invoice' });
    expect(link).not.toHaveAttribute('type');
    expect(link).toHaveAttribute('data-full-width');
    await user.click(link);
    expect(onClick).toHaveBeenCalledTimes(1);
    rerender(
      <Button as="a" href="/new" disabled onClick={onClick}>
        New invoice
      </Button>,
    );
    const disabledLink = screen.getByRole('link', { name: 'New invoice' });
    expect(disabledLink).toHaveAttribute('aria-disabled', 'true');
    expect(disabledLink).toHaveAttribute('tabindex', '-1');
    await user.click(disabledLink);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('has no axe violations across variants', async () => {
    const { container } = render(
      <div>
        {(['primary', 'secondary', 'outline', 'ghost', 'danger', 'link'] as const).map(
          (variant) => (
            <Button key={variant} variant={variant}>
              {variant}
            </Button>
          ),
        )}
        <Button loading>Loading</Button>
        <Button disabled>Disabled</Button>
      </div>,
    );
    await expectNoA11yViolations(container);
  });
});
