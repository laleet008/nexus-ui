import { clamp } from '../../utils/number';

export interface Rgba {
  /** 0–255 */
  r: number;
  g: number;
  b: number;
  /** 0–1 */
  a: number;
}

export interface Hsva {
  /** 0–360 */
  h: number;
  /** 0–100 */
  s: number;
  /** 0–100 */
  v: number;
  /** 0–1 */
  a: number;
}

const HEX = /^#?([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i;
const RGB = /^rgba?\(\s*(\d{1,3})[\s,]+(\d{1,3})[\s,]+(\d{1,3})(?:[\s,/]+([\d.]+%?))?\s*\)$/i;

/** Reads #rgb, #rgba, #rrggbb, #rrggbbaa and rgb()/rgba() strings. */
export function parseColor(input: string): Rgba | null {
  const text = input.trim();
  const hex = HEX.exec(text);
  if (hex) {
    let digits = hex[1] ?? '';
    if (digits.length <= 4) digits = Array.from(digits, (char) => char + char).join('');
    const channel = (index: number) => parseInt(digits.slice(index, index + 2), 16);
    return {
      r: channel(0),
      g: channel(2),
      b: channel(4),
      a: digits.length === 8 ? Math.round((channel(6) / 255) * 100) / 100 : 1,
    };
  }
  const rgb = RGB.exec(text);
  if (rgb) {
    const [r, g, b] = [rgb[1], rgb[2], rgb[3]].map((part) => Number(part));
    if ([r, g, b].some((channel) => channel === undefined || channel > 255)) return null;
    const alphaText = rgb[4];
    const alpha =
      alphaText === undefined
        ? 1
        : alphaText.endsWith('%')
          ? Number(alphaText.slice(0, -1)) / 100
          : Number(alphaText);
    return { r: r ?? 0, g: g ?? 0, b: b ?? 0, a: clamp(alpha, 0, 1) };
  }
  return null;
}

function toHexPair(value: number): string {
  return Math.round(clamp(value, 0, 255))
    .toString(16)
    .padStart(2, '0');
}

/** "#rrggbb", or "#rrggbbaa" when `withAlpha` and the colour is not opaque. */
export function rgbaToHex({ r, g, b, a }: Rgba, withAlpha = false): string {
  const base = `#${toHexPair(r)}${toHexPair(g)}${toHexPair(b)}`;
  return withAlpha && a < 1 ? `${base}${toHexPair(a * 255)}` : base;
}

export function rgbaToHsva({ r, g, b, a }: Rgba): Hsva {
  const red = r / 255;
  const green = g / 255;
  const blue = b / 255;
  const max = Math.max(red, green, blue);
  const min = Math.min(red, green, blue);
  const delta = max - min;
  let hue = 0;
  if (delta !== 0) {
    if (max === red) hue = ((green - blue) / delta) % 6;
    else if (max === green) hue = (blue - red) / delta + 2;
    else hue = (red - green) / delta + 4;
  }
  // Kept unrounded so hex → HSV → hex round-trips exactly; round for display.
  return {
    h: (hue * 60 + 360) % 360,
    s: max === 0 ? 0 : (delta / max) * 100,
    v: max * 100,
    a,
  };
}

export function hsvaToRgba({ h, s, v, a }: Hsva): Rgba {
  const saturation = s / 100;
  const value = v / 100;
  const chroma = value * saturation;
  const segment = (h % 360) / 60;
  const second = chroma * (1 - Math.abs((segment % 2) - 1));
  const [red, green, blue] =
    segment < 1
      ? [chroma, second, 0]
      : segment < 2
        ? [second, chroma, 0]
        : segment < 3
          ? [0, chroma, second]
          : segment < 4
            ? [0, second, chroma]
            : segment < 5
              ? [second, 0, chroma]
              : [chroma, 0, second];
  const offset = value - chroma;
  return {
    r: Math.round((red + offset) * 255),
    g: Math.round((green + offset) * 255),
    b: Math.round((blue + offset) * 255),
    a,
  };
}

export function hsvaToHex(hsva: Hsva, withAlpha = false): string {
  return rgbaToHex(hsvaToRgba(hsva), withAlpha);
}

/** CSS colour for the pure hue, used as the colour area background. */
export function hueToCss(hue: number): string {
  return rgbaToHex(hsvaToRgba({ h: hue, s: 100, v: 100, a: 1 }));
}

/** Relative luminance (WCAG 2) of an sRGB colour. */
export function luminance({ r, g, b }: Rgba): number {
  const linear = [r, g, b].map((channel) => {
    const value = channel / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * (linear[0] ?? 0) + 0.7152 * (linear[1] ?? 0) + 0.0722 * (linear[2] ?? 0);
}

/** WCAG contrast ratio between two colours, 1–21. */
export function contrastRatio(a: Rgba, b: Rgba): number {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return ((light ?? 0) + 0.05) / ((dark ?? 0) + 0.05);
}

const HUE_NAMES: [number, string][] = [
  [15, 'red'],
  [45, 'orange'],
  [70, 'yellow'],
  [160, 'green'],
  [190, 'cyan'],
  [260, 'blue'],
  [290, 'purple'],
  [335, 'pink'],
  [360, 'red'],
];

/** A rough spoken description ("dark blue", "light grey") for screen readers. */
export function describeColor(hsva: Hsva): string {
  const { h, s, v } = hsva;
  if (v < 12) return 'black';
  if (s < 10) {
    if (v > 92) return 'white';
    return v > 60 ? 'light grey' : v > 30 ? 'grey' : 'dark grey';
  }
  const hueName = HUE_NAMES.find(([limit]) => h < limit)?.[1] ?? 'red';
  const tone = v < 45 ? 'dark ' : s < 45 && v > 70 ? 'light ' : '';
  const vividness = s > 85 && v > 80 ? 'vivid ' : '';
  return `${vividness}${tone}${hueName}`.trim();
}
