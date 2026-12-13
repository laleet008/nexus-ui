import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { expectNoA11yViolations } from '../../test/axe';
import { FormField } from '../FormField';
import { Slider } from './Slider';

function mockTrack(container: HTMLElement, rect: Partial<DOMRect>) {
  const control = container.querySelector<HTMLElement>('[class~="control"]');
  if (!control) throw new Error('track not found');
  control.getBoundingClientRect = () =>
    ({ left: 0, top: 0, width: 200, height: 200, bottom: 200, right: 200, ...rect }) as DOMRect;
  return control;
}

describe('Slider', () => {
  it('exposes slider semantics and a formatted value text', () => {
    render(<Slider label="Volume" defaultValue={30} formatValue={(v) => `${String(v)}%`} />);
    const slider = screen.getByRole('slider', { name: 'Volume' });
    expect(slider).toHaveAttribute('aria-valuenow', '30');
    expect(slider).toHaveAttribute('aria-valuemin', '0');
    expect(slider).toHaveAttribute('aria-valuemax', '100');
    expect(slider).toHaveAttribute('aria-valuetext', '30%');
    expect(slider).toHaveAttribute('aria-orientation', 'horizontal');
  });

  it('supports the full keyboard model', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const onValueCommit = vi.fn();
    render(
      <Slider
        label="Brightness"
        defaultValue={50}
        step={5}
        onValueChange={onValueChange}
        onValueCommit={onValueCommit}
      />,
    );
    const slider = screen.getByRole('slider');
    await user.tab();
    expect(slider).toHaveFocus();
    await user.keyboard('{ArrowRight}');
    expect(slider).toHaveAttribute('aria-valuenow', '55');
    await user.keyboard('{ArrowDown}{ArrowDown}');
    expect(slider).toHaveAttribute('aria-valuenow', '45');
    await user.keyboard('{PageUp}');
    expect(slider).toHaveAttribute('aria-valuenow', '55');
    await user.keyboard('{End}');
    expect(slider).toHaveAttribute('aria-valuenow', '100');
    await user.keyboard('{ArrowUp}');
    expect(slider).toHaveAttribute('aria-valuenow', '100');
    await user.keyboard('{Home}{PageDown}{ArrowLeft}');
    expect(slider).toHaveAttribute('aria-valuenow', '0');
    await user.keyboard('a');
    expect(onValueChange).toHaveBeenLastCalledWith(0);
    expect(onValueCommit).toHaveBeenCalledWith(100);
  });

  it('flips horizontal arrow keys in right-to-left layouts', async () => {
    const user = userEvent.setup();
    render(
      <div dir="rtl">
        <Slider label="Balance" defaultValue={50} />
      </div>,
    );
    screen.getByRole('slider').focus();
    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('slider')).toHaveAttribute('aria-valuenow', '49');
  });

  it('keeps range thumbs ordered and separated', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <Slider
        defaultValue={[20, 30]}
        thumbLabels={['Minimum price', 'Maximum price']}
        step={5}
        minStepsBetweenThumbs={1}
        onValueChange={onValueChange}
        name="price"
      />,
    );
    const minThumb = screen.getByRole('slider', { name: 'Minimum price' });
    const maxThumb = screen.getByRole('slider', { name: 'Maximum price' });
    expect(minThumb).toHaveAttribute('aria-valuemax', '25');
    expect(maxThumb).toHaveAttribute('aria-valuemin', '25');
    minThumb.focus();
    await user.keyboard('{ArrowUp}{ArrowUp}{ArrowUp}');
    expect(minThumb).toHaveAttribute('aria-valuenow', '25');
    expect(onValueChange).toHaveBeenLastCalledWith([25, 30]);
    maxThumb.focus();
    await user.keyboard('{Home}');
    expect(maxThumb).toHaveAttribute('aria-valuenow', '30');
    expect(document.querySelector('input[name="price[0]"]')).toHaveValue('25');
    expect(document.querySelector('input[name="price[1]"]')).toHaveValue('30');
  });

  it('sets the value from pointer position and drags the closest thumb', () => {
    const onValueCommit = vi.fn();
    const { container } = render(
      <Slider label="Zoom" defaultValue={10} onValueCommit={onValueCommit} />,
    );
    const control = mockTrack(container, { width: 200 });
    fireEvent.pointerDown(control, { clientX: 100, button: 0, pointerId: 1 });
    const slider = screen.getByRole('slider');
    expect(slider).toHaveAttribute('aria-valuenow', '50');
    expect(slider).toHaveFocus();
    expect(container.firstElementChild).toHaveAttribute('data-dragging');
    fireEvent.pointerMove(control, { clientX: 150, pointerId: 1 });
    expect(slider).toHaveAttribute('aria-valuenow', '75');
    fireEvent.pointerMove(control, { clientX: 999, pointerId: 1 });
    expect(slider).toHaveAttribute('aria-valuenow', '100');
    fireEvent.pointerUp(control, { clientX: 20, pointerId: 1 });
    expect(slider).toHaveAttribute('aria-valuenow', '10');
    expect(onValueCommit).toHaveBeenCalledWith(10);
    fireEvent.pointerMove(control, { clientX: 150, pointerId: 1 });
    expect(slider).toHaveAttribute('aria-valuenow', '10');
  });

  it('maps pointer positions in RTL and vertical orientation', () => {
    const rtl = render(
      <div dir="rtl">
        <Slider label="RTL" defaultValue={0} />
      </div>,
    );
    const rtlControl = mockTrack(rtl.container, { width: 200 });
    fireEvent.pointerDown(rtlControl, { clientX: 50, button: 0, pointerId: 1 });
    expect(screen.getByRole('slider', { name: 'RTL' })).toHaveAttribute('aria-valuenow', '75');
    rtl.unmount();

    const vertical = render(<Slider label="Level" orientation="vertical" defaultValue={0} />);
    const verticalControl = mockTrack(vertical.container, { height: 200, bottom: 200 });
    fireEvent.pointerDown(verticalControl, { clientY: 50, button: 0, pointerId: 1 });
    const slider = screen.getByRole('slider', { name: 'Level' });
    expect(slider).toHaveAttribute('aria-valuenow', '75');
    expect(slider).toHaveAttribute('aria-orientation', 'vertical');
  });

  it('moves the nearer range thumb on pointer down', () => {
    const { container } = render(<Slider defaultValue={[20, 80]} thumbLabels={['From', 'To']} />);
    const control = mockTrack(container, { width: 100 });
    fireEvent.pointerDown(control, { clientX: 70, button: 0, pointerId: 1 });
    expect(screen.getByRole('slider', { name: 'To' })).toHaveAttribute('aria-valuenow', '70');
    expect(screen.getByRole('slider', { name: 'From' })).toHaveAttribute('aria-valuenow', '20');
  });

  it('ignores interaction when disabled or with a non-primary button', async () => {
    const user = userEvent.setup();
    const { container, rerender } = render(<Slider label="Off" defaultValue={5} disabled />);
    const slider = screen.getByRole('slider');
    expect(slider).toHaveAttribute('tabindex', '-1');
    expect(slider).toHaveAttribute('aria-disabled', 'true');
    const control = mockTrack(container, { width: 100 });
    fireEvent.pointerDown(control, { clientX: 90, button: 0, pointerId: 1 });
    fireEvent.keyDown(slider, { key: 'ArrowRight' });
    expect(slider).toHaveAttribute('aria-valuenow', '5');
    rerender(<Slider label="Off" defaultValue={5} />);
    fireEvent.pointerDown(control, { clientX: 90, button: 2, pointerId: 1 });
    expect(slider).toHaveAttribute('aria-valuenow', '5');
    await user.keyboard('{Tab}');
  });

  it('is controlled and renders marks and value bubbles', async () => {
    const user = userEvent.setup();
    function Controlled() {
      const [value, setValue] = useState(2);
      return (
        <Slider
          label="Rating"
          value={value}
          onValueChange={setValue}
          min={1}
          max={5}
          showValue
          marks={[{ value: 1, label: 'Poor' }, { value: 3 }, { value: 5, label: 'Great' }]}
          formatValue={(v) => `${String(v)} stars`}
        />
      );
    }
    render(<Controlled />);
    expect(screen.getByText('2 stars')).toBeInTheDocument();
    expect(screen.getByText('Poor')).toBeInTheDocument();
    screen.getByRole('slider').focus();
    await user.keyboard('{ArrowRight}');
    expect(screen.getByText('3 stars')).toBeInTheDocument();
  });

  it('is labelled by FormField', async () => {
    const { container } = render(
      <FormField label="Budget" description="Per night">
        <Slider defaultValue={120} max={500} step={10} name="budget" />
      </FormField>,
    );
    const slider = screen.getByRole('slider', { name: 'Budget' });
    expect(slider).toHaveAccessibleDescription('Per night');
    expect(container.querySelector('input[name="budget"]')).toHaveValue('120');
    await expectNoA11yViolations(container);
  });

  it('has no axe violations as a range', async () => {
    const { container } = render(
      <Slider
        defaultValue={[10, 90]}
        thumbLabels={['Minimum', 'Maximum']}
        marks={[{ value: 50 }]}
      />,
    );
    await expectNoA11yViolations(container);
  });
});
