import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef, useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { expectNoA11yViolations } from '../../test/axe';
import { Button } from '../Button';
import { ButtonGroup } from './ButtonGroup';
import { ToggleButton } from './ToggleButton';

describe('ButtonGroup', () => {
  it('renders a labelled group and passes size, variant and disabled to buttons', () => {
    const ref = createRef<HTMLDivElement>();
    render(
      <ButtonGroup ref={ref} label="Actions" size="sm" variant="outline" disabled attached>
        <Button>One</Button>
        <Button size="lg" variant="primary">
          Two
        </Button>
      </ButtonGroup>,
    );
    const group = screen.getByRole('group', { name: 'Actions' });
    expect(ref.current).toBe(group);
    expect(group).toHaveAttribute('data-attached');
    const one = screen.getByRole('button', { name: 'One' });
    expect(one).toHaveAttribute('data-size', 'sm');
    expect(one).toHaveAttribute('data-variant', 'outline');
    expect(one).toBeDisabled();
    const two = screen.getByRole('button', { name: 'Two' });
    expect(two).toHaveAttribute('data-size', 'lg');
    expect(two).toHaveAttribute('data-variant', 'primary');
  });

  it('acts as a toolbar with a single tab stop and arrow-key navigation', async () => {
    const user = userEvent.setup();
    render(
      <>
        <button type="button">before</button>
        <ButtonGroup label="Formatting" toolbar>
          <Button>Bold</Button>
          <Button disabled>Italic</Button>
          <Button>Underline</Button>
        </ButtonGroup>
        <button type="button">after</button>
      </>,
    );
    expect(screen.getByRole('toolbar', { name: 'Formatting' })).toBeInTheDocument();
    await user.click(screen.getByText('before'));
    await user.tab();
    expect(screen.getByRole('button', { name: 'Bold' })).toHaveFocus();
    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('button', { name: 'Underline' })).toHaveFocus();
    await user.tab();
    expect(screen.getByText('after')).toHaveFocus();
    await user.tab({ shift: true });
    expect(screen.getByRole('button', { name: 'Underline' })).toHaveFocus();
    await user.keyboard('{Home}');
    expect(screen.getByRole('button', { name: 'Bold' })).toHaveFocus();
  });

  it('supports vertical toolbars with up and down arrows', async () => {
    const user = userEvent.setup();
    const onKeyDown = vi.fn();
    render(
      <ButtonGroup label="Tools" toolbar orientation="vertical" onKeyDown={onKeyDown}>
        <Button>Pen</Button>
        <Button>Eraser</Button>
      </ButtonGroup>,
    );
    const toolbar = screen.getByRole('toolbar');
    expect(toolbar).toHaveAttribute('aria-orientation', 'vertical');
    screen.getByRole('button', { name: 'Pen' }).focus();
    await user.keyboard('{ArrowDown}');
    expect(screen.getByRole('button', { name: 'Eraser' })).toHaveFocus();
    expect(onKeyDown).toHaveBeenCalled();
  });

  it('manages single selection and keeps one item selected by default', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <ButtonGroup
        label="View"
        selectionMode="single"
        defaultValue={['list']}
        onValueChange={onValueChange}
      >
        <ToggleButton value="list">List</ToggleButton>
        <ToggleButton value="grid">Grid</ToggleButton>
      </ButtonGroup>,
    );
    const list = screen.getByRole('button', { name: 'List' });
    const grid = screen.getByRole('button', { name: 'Grid' });
    expect(list).toHaveAttribute('aria-pressed', 'true');
    await user.click(grid);
    expect(grid).toHaveAttribute('aria-pressed', 'true');
    expect(list).toHaveAttribute('aria-pressed', 'false');
    expect(onValueChange).toHaveBeenLastCalledWith(['grid']);
    await user.click(grid);
    expect(grid).toHaveAttribute('aria-pressed', 'true');
  });

  it('allows emptying single selection when allowEmpty is set', async () => {
    const user = userEvent.setup();
    render(
      <ButtonGroup label="Filter" selectionMode="single" allowEmpty defaultValue={['open']}>
        <ToggleButton value="open">Open</ToggleButton>
      </ButtonGroup>,
    );
    await user.click(screen.getByRole('button', { name: 'Open' }));
    expect(screen.getByRole('button', { name: 'Open' })).toHaveAttribute('aria-pressed', 'false');
  });

  it('supports controlled multiple selection', async () => {
    const user = userEvent.setup();
    function Controlled() {
      const [value, setValue] = useState<string[]>(['bold']);
      return (
        <>
          <ButtonGroup
            label="Style"
            selectionMode="multiple"
            value={value}
            onValueChange={setValue}
          >
            <ToggleButton value="bold">Bold</ToggleButton>
            <ToggleButton value="italic">Italic</ToggleButton>
          </ButtonGroup>
          <output>{value.join(',')}</output>
        </>
      );
    }
    render(<Controlled />);
    await user.click(screen.getByRole('button', { name: 'Italic' }));
    expect(screen.getByRole('status')).toHaveTextContent('bold,italic');
    await user.click(screen.getByRole('button', { name: 'Bold' }));
    expect(screen.getByRole('status')).toHaveTextContent('italic');
  });

  it('has no axe violations', async () => {
    const { container } = render(
      <ButtonGroup
        label="Alignment"
        selectionMode="single"
        toolbar
        attached
        defaultValue={['left']}
      >
        <ToggleButton value="left">Left</ToggleButton>
        <ToggleButton value="center">Center</ToggleButton>
      </ButtonGroup>,
    );
    await expectNoA11yViolations(container);
  });
});

describe('ToggleButton', () => {
  it('toggles its own pressed state when standalone', async () => {
    const user = userEvent.setup();
    const onPressedChange = vi.fn();
    render(<ToggleButton onPressedChange={onPressedChange}>Mute</ToggleButton>);
    const button = screen.getByRole('button', { name: 'Mute' });
    expect(button).toHaveAttribute('aria-pressed', 'false');
    await user.click(button);
    expect(button).toHaveAttribute('aria-pressed', 'true');
    expect(onPressedChange).toHaveBeenCalledWith(true);
  });

  it('respects controlled pressed state and preventDefault in onClick', async () => {
    const user = userEvent.setup();
    const onPressedChange = vi.fn();
    const { rerender } = render(
      <ToggleButton pressed onPressedChange={onPressedChange}>
        Pin
      </ToggleButton>,
    );
    await user.click(screen.getByRole('button', { name: 'Pin' }));
    expect(onPressedChange).toHaveBeenCalledWith(false);
    expect(screen.getByRole('button', { name: 'Pin' })).toHaveAttribute('aria-pressed', 'true');
    rerender(
      <ToggleButton onPressedChange={onPressedChange} onClick={(event) => event.preventDefault()}>
        Pin
      </ToggleButton>,
    );
    await user.click(screen.getByRole('button', { name: 'Pin' }));
    expect(onPressedChange).toHaveBeenCalledTimes(1);
  });
});
