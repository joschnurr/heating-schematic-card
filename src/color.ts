import type { ColorStop } from './types.ts';

export const DEFAULT_COLORS: ColorStop[] = [
  { temperature: 17, color: '#1e63e9' },
  { temperature: 27, color: '#00a9d6' },
  { temperature: 37, color: '#17b978' },
  { temperature: 44, color: '#a8cc2e' },
  { temperature: 50, color: '#ffd21f' },
  { temperature: 56, color: '#ffa01a' },
  { temperature: 62, color: '#fa6a1c' },
  { temperature: 67, color: '#e8261c' },
  { temperature: 80, color: '#c4001a' },
  { temperature: 90, color: '#a0002e' },
  { temperature: 102, color: '#c2006b' },
];

export const NO_VALUE = '#5f666d';

const HEX = /^#[0-9a-f]{6}$/i;

/** Drops unusable stops and sorts the rest; falls back to the default scale. */
export function cleanScale(stops: unknown): ColorStop[] {
  if (!Array.isArray(stops)) return DEFAULT_COLORS;
  const ok = stops
    .filter((s) => s && typeof s.temperature === 'number' && Number.isFinite(s.temperature) && HEX.test(String(s.color)))
    .sort((a, b) => a.temperature - b.temperature);
  return ok.length ? ok : DEFAULT_COLORS;
}

/** Colour for a temperature in °C, blended between the neighbouring stops. */
export function colorFor(celsius: number | undefined, scale: ColorStop[]): string {
  if (celsius === undefined || !Number.isFinite(celsius)) return NO_VALUE;
  if (celsius <= scale[0].temperature) return scale[0].color;
  for (let i = 1; i < scale.length; i++) {
    const a = scale[i - 1];
    const b = scale[i];
    if (celsius <= b.temperature) {
      const f = b.temperature === a.temperature ? 1 : (celsius - a.temperature) / (b.temperature - a.temperature);
      const part = (hex: string, at: number) => parseInt(hex.slice(at, at + 2), 16);
      return '#' + [1, 3, 5]
        .map((at) => Math.round(part(a.color, at) * (1 - f) + part(b.color, at) * f).toString(16).padStart(2, '0'))
        .join('');
    }
  }
  return scale[scale.length - 1].color;
}
