import {
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from 'react';
import { useControllableState } from '../../hooks/useControllableState';
import { useRovingFocus } from '../../hooks/useRovingFocus';
import { useRovingTabIndex } from '../../hooks/useRovingTabIndex';
import { CheckIcon, PipetteIcon } from '../../icons';
import { FloatingPanel } from '../../primitives/FloatingPanel';
import { cx } from '../../utils/cx';
import { isRtl } from '../../utils/dom';
import { clamp } from '../../utils/number';
import { useFieldControl } from '../FormField';
import { IconButton } from '../IconButton';
import { Input } from '../Input';
import { VisuallyHidden } from '../VisuallyHidden';
import {
  describeColor,
  hsvaToHex,
  hueToCss,
  parseColor,
  rgbaToHex,
  rgbaToHsva,
  type Hsva,
} from './colorUtils';
import styles from './ColorPicker.module.css';

export interface ColorSwatch {
  value: string;
  /** Accessible name, e.g. "Ocean blue". */
  label: string;
}

export interface ColorPickerProps {
  /** Colour as a hex string (controlled). */
  value?: string;
  defaultValue?: string;
  onValueChange?: (hex: string) => void;
  /** Allow transparency; the value becomes #rrggbbaa when not opaque. */
  withAlpha?: boolean;
  /** Preset colours shown under the editor. */
  swatches?: readonly ColorSwatch[];
  /** Render the editor in the page instead of behind a button. */
  inline?: boolean;
  /** Accessible name when there is no FormField label. */
  'aria-label'?: string;
  disabled?: boolean;
  invalid?: boolean;
  /** Submits the hex value with a form. */
  name?: string;
  size?: 'sm' | 'md' | 'lg';
  id?: string;
  className?: string;
}

interface EyeDropperResult {
  sRGBHex: string;
}
interface EyeDropperConstructor {
  new (): { open: () => Promise<EyeDropperResult> };
}

function getEyeDropper(): EyeDropperConstructor | undefined {
  return (window as Window & { EyeDropper?: EyeDropperConstructor }).EyeDropper;
}

function relativePosition(event: PointerEvent<HTMLElement>) {
  const rect = event.currentTarget.getBoundingClientRect();
  return {
    x: rect.width === 0 ? 0 : clamp((event.clientX - rect.left) / rect.width, 0, 1),
    y: rect.height === 0 ? 0 : clamp((event.clientY - rect.top) / rect.height, 0, 1),
  };
}

/** Pointer handlers that report the position inside the element while dragging. */
function useDrag(
  onMove: (position: { x: number; y: number; rtl: boolean }) => void,
  focusTarget: () => HTMLElement | null,
) {
  const pointerId = useRef<number | null>(null);
  return {
    onPointerDown(event: PointerEvent<HTMLDivElement>) {
      if (event.button !== 0) return;
      event.preventDefault();
      pointerId.current = event.pointerId;
      event.currentTarget.setPointerCapture(event.pointerId);
      focusTarget()?.focus();
      onMove({ ...relativePosition(event), rtl: isRtl(event.currentTarget) });
    },
    onPointerMove(event: PointerEvent<HTMLDivElement>) {
      if (pointerId.current !== event.pointerId) return;
      onMove({ ...relativePosition(event), rtl: isRtl(event.currentTarget) });
    },
    onPointerUp(event: PointerEvent<HTMLDivElement>) {
      if (pointerId.current !== event.pointerId) return;
      pointerId.current = null;
      event.currentTarget.releasePointerCapture(event.pointerId);
    },
  };
}

interface ColorSliderProps {
  label: string;
  value: number;
  max: number;
  valueText: string;
  background: string;
  thumbColor: string;
  onChange: (value: number) => void;
  disabled: boolean;
}

function ColorSlider({
  label,
  value,
  max,
  valueText,
  background,
  thumbColor,
  onChange,
  disabled,
}: ColorSliderProps) {
  const thumbRef = useRef<HTMLDivElement>(null);
  const drag = useDrag(
    ({ x, rtl }) => {
      onChange(Math.round((rtl ? 1 - x : x) * max));
    },
    () => thumbRef.current,
  );

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const rtl = isRtl(event.currentTarget);
    const step = event.shiftKey ? 10 : 1;
    const deltas: Record<string, number> = {
      ArrowRight: rtl ? -step : step,
      ArrowLeft: rtl ? step : -step,
      ArrowUp: step,
      ArrowDown: -step,
      PageUp: 10,
      PageDown: -10,
    };
    let next: number | undefined;
    if (event.key in deltas) next = value + (deltas[event.key] ?? 0);
    if (event.key === 'Home') next = 0;
    if (event.key === 'End') next = max;
    if (next === undefined) return;
    event.preventDefault();
    onChange(clamp(next, 0, max));
  }

  return (
    <div
      className={styles.slider}
      style={{ '--nx-picker-track': background } as CSSProperties}
      {...(disabled ? {} : drag)}
    >
      <div
        ref={thumbRef}
        role="slider"
        tabIndex={disabled ? -1 : 0}
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuenow={value}
        aria-valuetext={valueText}
        aria-disabled={disabled || undefined}
        className={styles.sliderThumb}
        style={
          {
            '--nx-picker-pos': `${String((value / max) * 100)}%`,
            '--nx-picker-thumb': thumbColor,
          } as CSSProperties
        }
        onKeyDown={disabled ? undefined : handleKeyDown}
      />
    </div>
  );
}

interface EditorProps {
  hsva: Hsva;
  onChange: (next: Hsva) => void;
  withAlpha: boolean;
  swatches: readonly ColorSwatch[] | undefined;
  disabled: boolean;
}

function ColorEditor({ hsva, onChange, withAlpha, swatches, disabled }: EditorProps) {
  const hex = hsvaToHex(hsva, withAlpha);
  const opaqueHex = hsvaToHex({ ...hsva, a: 1 });
  const [hexText, setHexText] = useState(hex);
  const [hexError, setHexError] = useState(false);
  const areaThumbRef = useRef<HTMLDivElement>(null);
  const swatchesRef = useRef<HTMLDivElement>(null);
  const hexErrorId = useId();

  useEffect(() => {
    setHexText(hex);
    setHexError(false);
  }, [hex]);

  const areaDrag = useDrag(
    ({ x, y, rtl }) => {
      onChange({ ...hsva, s: Math.round((rtl ? 1 - x : x) * 100), v: Math.round((1 - y) * 100) });
    },
    () => areaThumbRef.current,
  );

  function handleAreaKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const rtl = isRtl(event.currentTarget);
    const step = event.shiftKey ? 10 : 1;
    let { s, v } = hsva;
    switch (event.key) {
      case 'ArrowRight':
        s += rtl ? -step : step;
        break;
      case 'ArrowLeft':
        s += rtl ? step : -step;
        break;
      case 'ArrowUp':
        v += step;
        break;
      case 'ArrowDown':
        v -= step;
        break;
      case 'PageUp':
        v += 10;
        break;
      case 'PageDown':
        v -= 10;
        break;
      case 'Home':
        s = 0;
        break;
      case 'End':
        s = 100;
        break;
      default:
        return;
    }
    event.preventDefault();
    onChange({ ...hsva, s: clamp(s, 0, 100), v: clamp(v, 0, 100) });
  }

  function commitHex() {
    const parsed = parseColor(
      hexText.startsWith('#') || hexText.startsWith('rgb') ? hexText : `#${hexText}`,
    );
    if (!parsed) {
      setHexError(true);
      return;
    }
    const next = rgbaToHsva({ ...parsed, a: withAlpha ? parsed.a : 1 });
    // Greys have no hue; keep the current one so the area does not jump.
    onChange(next.s === 0 ? { ...next, h: hsva.h } : next);
    setHexError(false);
  }

  const handleSwatchKeys = useRovingFocus({
    orientation: 'horizontal',
    itemSelector: '[role="radio"]',
  });
  useRovingTabIndex(swatchesRef, '[role="radio"]', true);

  const saturation = Math.round(hsva.s);
  const brightness = Math.round(hsva.v);
  const hue = Math.round(hsva.h);
  const valueText = `${describeColor(hsva)}, saturation ${String(saturation)}%, brightness ${String(brightness)}%`;

  return (
    <div className={styles.editor} data-disabled={disabled || undefined}>
      <div
        className={styles.area}
        style={{ '--nx-picker-hue': hueToCss(hsva.h) } as CSSProperties}
        {...(disabled ? {} : areaDrag)}
      >
        <div
          ref={areaThumbRef}
          role="slider"
          tabIndex={disabled ? -1 : 0}
          aria-label="Saturation and brightness"
          aria-roledescription="2D slider"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={saturation}
          aria-valuetext={valueText}
          aria-disabled={disabled || undefined}
          className={styles.areaThumb}
          style={
            {
              '--nx-picker-x': `${String(hsva.s)}%`,
              '--nx-picker-y': `${String(100 - hsva.v)}%`,
              '--nx-picker-thumb': opaqueHex,
            } as CSSProperties
          }
          onKeyDown={disabled ? undefined : handleAreaKeyDown}
        />
      </div>
      <ColorSlider
        label="Hue"
        value={hue}
        max={360}
        valueText={`${String(hue)} degrees, ${describeColor({ h: hsva.h, s: 100, v: 100, a: 1 })}`}
        background="linear-gradient(to right, #f00 0%, #ff0 17%, #0f0 33%, #0ff 50%, #00f 67%, #f0f 83%, #f00 100%)"
        thumbColor={hueToCss(hsva.h)}
        disabled={disabled}
        onChange={(h) => {
          onChange({ ...hsva, h });
        }}
      />
      {withAlpha && (
        <ColorSlider
          label="Opacity"
          value={Math.round(hsva.a * 100)}
          max={100}
          valueText={`${String(Math.round(hsva.a * 100))}%`}
          background={`linear-gradient(to right, transparent, ${opaqueHex})`}
          thumbColor={hex}
          disabled={disabled}
          onChange={(alpha) => {
            onChange({ ...hsva, a: alpha / 100 });
          }}
        />
      )}
      <div className={styles.fields}>
        <span
          className={styles.preview}
          style={{ '--nx-picker-preview': hex } as CSSProperties}
          aria-hidden="true"
        />
        <Input
          size="sm"
          aria-label="Hex colour"
          aria-describedby={hexError ? hexErrorId : undefined}
          invalid={hexError}
          disabled={disabled}
          value={hexText}
          spellCheck={false}
          autoComplete="off"
          className={styles.hexInput}
          onChange={(event) => {
            setHexText(event.target.value);
          }}
          onBlur={commitHex}
          onKeyDown={(event) => {
            if (event.key === 'Enter') commitHex();
          }}
        />
        {getEyeDropper() && (
          <IconButton
            size="sm"
            variant="outline"
            label="Pick a colour from the screen"
            icon={<PipetteIcon />}
            disabled={disabled}
            onClick={() => {
              const EyeDropper = getEyeDropper();
              if (!EyeDropper) return;
              new EyeDropper()
                .open()
                .then((result) => {
                  const parsed = parseColor(result.sRGBHex);
                  if (parsed) onChange(rgbaToHsva({ ...parsed, a: hsva.a }));
                })
                .catch(() => {
                  // The user cancelled the picker; keep the current colour.
                });
            }}
          />
        )}
      </div>
      {hexError && (
        <span id={hexErrorId} className={styles.error} role="alert">
          Enter a colour such as #3366ff.
        </span>
      )}
      {swatches && swatches.length > 0 && (
        // Focus moves between the radios with roving tabindex; the group itself is not a stop.
        // eslint-disable-next-line jsx-a11y/interactive-supports-focus
        <div
          ref={swatchesRef}
          role="radiogroup"
          aria-label="Preset colours"
          className={styles.swatches}
          onKeyDown={handleSwatchKeys}
        >
          {swatches.map((swatch) => {
            const parsed = parseColor(swatch.value);
            const swatchHex = parsed ? rgbaToHex(parsed, withAlpha) : swatch.value;
            const checked = swatchHex.toLowerCase() === hex.toLowerCase();
            return (
              <button
                key={swatch.value}
                type="button"
                role="radio"
                aria-checked={checked}
                aria-label={swatch.label}
                title={swatch.label}
                disabled={disabled}
                className={styles.swatch}
                data-roving-preferred={checked || undefined}
                style={{ '--nx-picker-swatch': swatch.value } as CSSProperties}
                onClick={() => {
                  if (parsed) onChange(rgbaToHsva({ ...parsed, a: withAlpha ? parsed.a : 1 }));
                }}
              >
                {checked && <CheckIcon aria-hidden="true" className={styles.swatchCheck} />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

/**
 * Choose a colour with a saturation/brightness area, hue and opacity sliders,
 * a hex field, preset swatches and (where supported) the system eyedropper.
 */
export function ColorPicker({
  value,
  defaultValue = '#3366ff',
  onValueChange,
  withAlpha = false,
  swatches,
  inline = false,
  disabled,
  invalid,
  name,
  size = 'md',
  id,
  className,
  'aria-label': ariaLabel,
}: ColorPickerProps) {
  const field = useFieldControl({ id, disabled, invalid });
  const [hex, setHex] = useControllableState({ value, defaultValue, onChange: onValueChange });
  const [hsva, setHsva] = useState<Hsva>(() =>
    rgbaToHsva(parseColor(hex) ?? { r: 0, g: 0, b: 0, a: 1 }),
  );
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const dialogLabelId = useId();
  const valueId = useId();

  // Follow outside changes to the value without losing the hue of greys.
  useEffect(() => {
    setHsva((current) => {
      if (hsvaToHex(current, withAlpha).toLowerCase() === hex.toLowerCase()) return current;
      const parsed = parseColor(hex);
      if (!parsed) return current;
      const next = rgbaToHsva(parsed);
      return next.s === 0 ? { ...next, h: current.h } : next;
    });
  }, [hex, withAlpha]);

  function handleChange(next: Hsva) {
    setHsva(next);
    setHex(hsvaToHex(next, withAlpha));
  }

  const displayHex = hsvaToHex(hsva, withAlpha);
  const description = describeColor(hsva);
  const editor: ReactNode = (
    <ColorEditor
      hsva={hsva}
      onChange={handleChange}
      withAlpha={withAlpha}
      swatches={swatches}
      disabled={field.disabled}
    />
  );
  const hiddenInput = name ? <input type="hidden" name={name} value={displayHex} /> : null;

  if (inline) {
    return (
      <div
        role="group"
        aria-label={ariaLabel}
        aria-labelledby={ariaLabel ? undefined : field.labelledBy}
        className={cx(styles.inline, className)}
      >
        {editor}
        {hiddenInput}
      </div>
    );
  }

  return (
    <div className={cx(styles.root, className)}>
      <button
        ref={triggerRef}
        id={field.id}
        type="button"
        className={styles.trigger}
        data-size={size}
        data-invalid={field.invalid || undefined}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={ariaLabel ? `${ariaLabel}: ${displayHex}, ${description}` : undefined}
        aria-labelledby={
          ariaLabel ? undefined : field.labelledBy && `${field.labelledBy} ${valueId}`
        }
        aria-describedby={field.describedBy}
        disabled={field.disabled}
        onClick={() => {
          setOpen((previous) => !previous);
        }}
      >
        <span
          className={styles.triggerSwatch}
          style={{ '--nx-picker-preview': displayHex } as CSSProperties}
          aria-hidden="true"
        />
        <span id={valueId} className={styles.triggerText}>
          {displayHex}
          <VisuallyHidden>, {description}</VisuallyHidden>
        </span>
      </button>
      {hiddenInput}
      <FloatingPanel
        open={open}
        onDismiss={() => {
          setOpen(false);
        }}
        anchorRef={triggerRef}
        role="dialog"
        aria-modal="false"
        aria-labelledby={dialogLabelId}
        className={styles.panel}
      >
        <span id={dialogLabelId} hidden>
          Choose colour
        </span>
        {editor}
      </FloatingPanel>
    </div>
  );
}
