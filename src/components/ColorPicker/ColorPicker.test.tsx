import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { expectNoA11yViolations } from '../../test/axe';
import { FormField } from '../FormField';
import { ColorPicker } from './ColorPicker';
import {
  contrastRatio,
  describeColor,
  hsvaToHex,
  hsvaToRgba,
  parseColor,
  rgbaToHex,
  rgbaToHsva,
} from './colorUtils';

describe('colorUtils', () => {
  it('parses hex and rgb strings', () => {
    expect(parseColor('#36f')).toEqual({ r: 51, g: 102, b: 255, a: 1 });
    expect(parseColor('3366ff80')).toEqual({ r: 51, g: 102, b: 255, a: 0.5 });
    expect(parseColor('#3366ff')).toEqual({ r: 51, g: 102, b: 255, a: 1 });
    expect(parseColor('rgb(10, 20, 30)')).toEqual({ r: 10, g: 20, b: 30, a: 1 });
    expect(parseColor('rgba(10 20 30 / 50%)')).toEqual({ r: 10, g: 20, b: 30, a: 0.5 });
    expect(parseColor('rgba(10,20,30,2)')).toEqual({ r: 10, g: 20, b: 30, a: 1 });
    expect(parseColor('rgb(300, 0, 0)')).toBeNull();
    expect(parseColor('blue')).toBeNull();
  });

  it('round-trips between RGB, HSV and hex', () => {
    const colours = [
      '#3366ff',
      '#ff0000',
      '#00ff00',
      '#0000ff',
      '#ffff00',
      '#ff00ff',
      '#00ffff',
      '#808080',
    ];
    for (const hex of colours) {
      const rgba = parseColor(hex)!;
      expect(rgbaToHex(hsvaToRgba(rgbaToHsva(rgba)))).toBe(hex);
    }
    expect(rgbaToHsva({ r: 0, g: 0, b: 0, a: 1 })).toEqual({ h: 0, s: 0, v: 0, a: 1 });
    expect(hsvaToHex({ h: 220, s: 80, v: 100, a: 0.5 }, true)).toBe('#3377ff80');
    expect(hsvaToHex({ h: 220, s: 80, v: 100, a: 0.5 })).toBe('#3377ff');
  });

  it('computes contrast and rough colour names', () => {
    const white = { r: 255, g: 255, b: 255, a: 1 };
    const black = { r: 0, g: 0, b: 0, a: 1 };
    expect(contrastRatio(white, black)).toBeCloseTo(21);
    expect(describeColor({ h: 0, s: 0, v: 5, a: 1 })).toBe('black');
    expect(describeColor({ h: 0, s: 0, v: 98, a: 1 })).toBe('white');
    expect(describeColor({ h: 0, s: 0, v: 70, a: 1 })).toBe('light grey');
    expect(describeColor({ h: 0, s: 0, v: 50, a: 1 })).toBe('grey');
    expect(describeColor({ h: 0, s: 0, v: 20, a: 1 })).toBe('dark grey');
    expect(describeColor({ h: 225, s: 90, v: 95, a: 1 })).toBe('vivid blue');
    expect(describeColor({ h: 120, s: 60, v: 30, a: 1 })).toBe('dark green');
    expect(describeColor({ h: 30, s: 30, v: 90, a: 1 })).toBe('light orange');
    expect(describeColor({ h: 350, s: 60, v: 60, a: 1 })).toBe('red');
  });
});

function sliders() {
  return {
    area: screen.getByRole('slider', { name: 'Saturation and brightness' }),
    hue: screen.getByRole('slider', { name: 'Hue' }),
  };
}

describe('ColorPicker', () => {
  afterEach(() => {
    delete (window as Window & { EyeDropper?: unknown }).EyeDropper;
  });

  it('names the trigger with the label, value and colour description', async () => {
    const user = userEvent.setup();
    render(
      <FormField label="Brand colour">
        <ColorPicker defaultValue="#3366ff" name="brand" />
      </FormField>,
    );
    const trigger = screen.getByRole('button', { name: 'Brand colour #3366ff, blue' });
    expect(document.querySelector('input[name="brand"]')).toHaveValue('#3366ff');
    await user.click(trigger);
    expect(screen.getByRole('dialog', { name: 'Choose colour' })).toBeInTheDocument();
    expect(sliders().area).toHaveFocus();
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });

  it('adjusts saturation and brightness with the keyboard', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <ColorPicker
        aria-label="Accent"
        inline
        defaultValue="#808080"
        onValueChange={onValueChange}
      />,
    );
    const { area } = sliders();
    expect(area).toHaveAttribute('aria-valuetext', 'grey, saturation 0%, brightness 50%');
    area.focus();
    await user.keyboard('{End}');
    expect(onValueChange).toHaveBeenLastCalledWith('#800000');
    await user.keyboard('{Home}{ArrowUp}{Shift>}{ArrowRight}{/Shift}');
    expect(area).toHaveAttribute('aria-valuenow', '10');
    expect(area).toHaveAttribute('aria-valuetext', expect.stringContaining('brightness 51%'));
    await user.keyboard('{PageUp}{PageDown}{PageDown}{ArrowDown}{ArrowLeft}');
    expect(area).toHaveAttribute(
      'aria-valuetext',
      expect.stringContaining('saturation 9%, brightness 40%'),
    );
    await user.keyboard('a');
    expect(area).toHaveAttribute('aria-valuenow', '9');
  });

  it('changes hue and opacity with sliders', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <ColorPicker
        aria-label="Fill"
        inline
        withAlpha
        defaultValue="#ff0000"
        onValueChange={onValueChange}
      />,
    );
    const { hue } = sliders();
    hue.focus();
    await user.keyboard('{Shift>}{ArrowRight}{/Shift}');
    expect(hue).toHaveAttribute('aria-valuenow', '10');
    await user.keyboard('{End}');
    expect(hue).toHaveAttribute('aria-valuetext', '360 degrees, vivid red');
    await user.keyboard('{Home}{PageUp}{PageDown}{ArrowUp}{ArrowDown}{ArrowLeft}');
    expect(hue).toHaveAttribute('aria-valuenow', '0');
    const opacity = screen.getByRole('slider', { name: 'Opacity' });
    opacity.focus();
    await user.keyboard('{PageDown}{PageDown}');
    expect(opacity).toHaveAttribute('aria-valuetext', '80%');
    expect(onValueChange).toHaveBeenLastCalledWith('#ff0000cc');
  });

  it('mirrors horizontal keys in RTL', async () => {
    const user = userEvent.setup();
    render(
      <div dir="rtl">
        <ColorPicker aria-label="Fill" inline defaultValue="#808080" />
      </div>,
    );
    const { area, hue } = sliders();
    area.focus();
    await user.keyboard('{ArrowLeft}');
    expect(area).toHaveAttribute('aria-valuenow', '1');
    hue.focus();
    await user.keyboard('{ArrowLeft}');
    expect(hue).toHaveAttribute('aria-valuenow', '1');
  });

  it('sets the colour by dragging in the area and sliders', () => {
    const onValueChange = vi.fn();
    const { container } = render(
      <ColorPicker aria-label="Fill" inline defaultValue="#000000" onValueChange={onValueChange} />,
    );
    const area = container.querySelector<HTMLElement>('[class~="area"]')!;
    area.getBoundingClientRect = () => ({
      left: 0,
      top: 0,
      width: 100,
      height: 100,
      right: 100,
      bottom: 100,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    });
    fireEvent.pointerDown(area, { clientX: 100, clientY: 0, button: 0, pointerId: 1 });
    expect(onValueChange).toHaveBeenLastCalledWith('#ff0000');
    fireEvent.pointerMove(area, { clientX: 50, clientY: 50, pointerId: 1 });
    expect(onValueChange).toHaveBeenLastCalledWith('#804040');
    fireEvent.pointerUp(area, { pointerId: 1 });
    fireEvent.pointerMove(area, { clientX: 0, clientY: 0, pointerId: 1 });
    expect(onValueChange).toHaveBeenCalledTimes(2);
    fireEvent.pointerDown(area, { clientX: 0, clientY: 0, button: 2, pointerId: 2 });
    expect(onValueChange).toHaveBeenCalledTimes(2);

    const hueTrack = container.querySelector<HTMLElement>('[class~="slider"]')!;
    hueTrack.getBoundingClientRect = () => ({
      left: 0,
      top: 0,
      width: 360,
      height: 10,
      right: 360,
      bottom: 10,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    });
    fireEvent.pointerDown(hueTrack, { clientX: 120, clientY: 5, button: 0, pointerId: 1 });
    expect(screen.getByRole('slider', { name: 'Hue' })).toHaveAttribute('aria-valuenow', '120');
    expect(screen.getByRole('slider', { name: 'Hue' })).toHaveFocus();
  });

  it('accepts hex and rgb text, keeping the hue of greys', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <ColorPicker aria-label="Fill" inline defaultValue="#3366ff" onValueChange={onValueChange} />,
    );
    const input = screen.getByRole('textbox', { name: 'Hex colour' });
    await user.clear(input);
    await user.type(input, 'f60{Enter}');
    expect(onValueChange).toHaveBeenLastCalledWith('#ff6600');
    await user.clear(input);
    await user.type(input, 'rgb(128, 128, 128)');
    await user.tab();
    expect(onValueChange).toHaveBeenLastCalledWith('#808080');
    expect(sliders().hue).toHaveAttribute('aria-valuenow', '24');
    await user.clear(input);
    await user.type(input, 'nope');
    await user.tab();
    expect(screen.getByRole('alert')).toHaveTextContent('Enter a colour such as #3366ff.');
    expect(input).toHaveAttribute('aria-invalid', 'true');
  });

  it('chooses preset swatches as a radio group with roving focus', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <ColorPicker
        aria-label="Label colour"
        inline
        defaultValue="#22c55e"
        onValueChange={onValueChange}
        swatches={[
          { value: '#ef4444', label: 'Red' },
          { value: '#22c55e', label: 'Green' },
          { value: '#3b82f6', label: 'Blue' },
        ]}
      />,
    );
    const group = screen.getByRole('radiogroup', { name: 'Preset colours' });
    expect(group).toBeInTheDocument();
    const green = screen.getByRole('radio', { name: 'Green' });
    expect(green).toHaveAttribute('aria-checked', 'true');
    expect(green).toHaveAttribute('tabindex', '0');
    expect(screen.getByRole('radio', { name: 'Red' })).toHaveAttribute('tabindex', '-1');
    green.focus();
    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('radio', { name: 'Blue' })).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(onValueChange).toHaveBeenLastCalledWith('#3b82f6');
    await user.click(screen.getByRole('radio', { name: 'Red' }));
    expect(onValueChange).toHaveBeenLastCalledWith('#ef4444');
  });

  it('uses the EyeDropper API when available', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    let result: Promise<{ sRGBHex: string }> = Promise.resolve({ sRGBHex: '#123456' });
    (window as Window & { EyeDropper?: unknown }).EyeDropper = class {
      open() {
        return result;
      }
    };
    render(<ColorPicker aria-label="Fill" inline onValueChange={onValueChange} />);
    await user.click(screen.getByRole('button', { name: 'Pick a colour from the screen' }));
    expect(onValueChange).toHaveBeenLastCalledWith('#123456');
    const cancelled = Promise.reject(new Error('cancelled'));
    cancelled.catch(() => undefined);
    result = cancelled;
    await user.click(screen.getByRole('button', { name: 'Pick a colour from the screen' }));
    expect(onValueChange).toHaveBeenCalledOnce();
  });

  it('follows a controlled value and supports disabled', async () => {
    const user = userEvent.setup();
    function Controlled() {
      const [colour, setColour] = useState('#000000');
      return (
        <>
          <ColorPicker aria-label="Fill" value={colour} onValueChange={setColour} />
          <button type="button" onClick={() => setColour('#00ff00')}>
            Green
          </button>
          <button type="button" onClick={() => setColour('not a colour')}>
            Broken
          </button>
        </>
      );
    }
    render(<Controlled />);
    await user.click(screen.getByRole('button', { name: 'Green' }));
    expect(screen.getByRole('button', { name: /^Fill:/ })).toHaveTextContent('#00ff00');
    await user.click(screen.getByRole('button', { name: 'Broken' }));
    expect(screen.getByRole('button', { name: /^Fill:/ })).toHaveTextContent('#00ff00');

    render(<ColorPicker aria-label="Locked" disabled inline />);
    expect(screen.getAllByRole('slider', { name: 'Hue' })[0]).toHaveAttribute(
      'aria-disabled',
      'true',
    );
  });

  it('has no axe violations', async () => {
    const user = userEvent.setup();
    const { baseElement } = render(
      <FormField label="Theme colour">
        <ColorPicker withAlpha swatches={[{ value: '#ef4444', label: 'Red' }]} />
      </FormField>,
    );
    await user.click(screen.getByRole('button'));
    await expectNoA11yViolations(baseElement);
  });
});
