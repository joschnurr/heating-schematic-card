import { nothing, svg, type SVGTemplateResult } from 'lit';
import { colorFor } from './color.ts';
import type { FullConfig } from './config.ts';
import { celsiusOf, valueText } from './model.ts';
import type { Hass, ValueConfig } from './types.ts';

export type Part = SVGTemplateResult | typeof nothing;
export type Anchor = 'start' | 'middle' | 'end';
export type Tap = (value: ValueConfig) => void;
export interface Pipe { d: string; color: string; flowing?: boolean }

export const GREEN = 'var(--success-color, #4caf50)';
export const RED = 'var(--error-color, #f44336)';
export const YELLOW = 'var(--warning-color, #ffa600)';
const PUMP = 'M2 21V15H3.5C3.2 14 3 13 3 12A9 9 0 0 1 12 3H22V9H20.5C20.8 10 21 11 21 12A9 9 0 0 1 12 21H2M5 12C5 13.3 5.3 14.4 5.9 15.5'
  + 'L9 13.7A3.5 3.5 0 0 1 8.5 12A3.5 3.5 0 0 1 12 8.5V5A7 7 0 0 0 5 12Z';

export type Pen = ReturnType<typeof createPen>;

/** Drawing helpers for one render; `view` is the drawing's width in units, `width` the card's real width in px. */
export function createPen(hass: Hass | undefined, c: FullConfig, view: number, width: number, onTap: Tap) {
  const { display } = c;
  const k = view / Math.max(240, width || 1000);
  const scale = Math.min(2, Math.max(0.5, Number(display.font_scale) || 1));
  const L = Math.min(46, Math.max(25, 14 * k) * scale);
  const M = Math.min(42, Math.max(19, 12.5 * k) * scale);
  const S = Math.min(32, Math.max(16, 10.5 * k) * scale);
  const pumpRadius = Math.min(27, Math.max(19, 9 * k));
  const textWidth = (t: string, size: number) => t.length * size * 0.54;
  /** Shrinks a text only when it would leave the room reserved for it. */
  const fit = (t: string, size: number, room: number) => Math.min(size, room / (t.length * 0.54));
  const temp = (v?: ValueConfig) => colorFor(celsiusOf(hass, v?.entity), c.colors);
  const backColor = (v?: ValueConfig) => (display.return_by_temperature ? temp(v) : display.return_color ?? '#2f86d6');

  /** Connected pipes: all outlines first, so that joints stay clean. */
  const pipes = (list: Pipe[]): Part => svg`
    ${list.map((p) => svg`<path d=${p.d} class="line" stroke="#000" stroke-opacity=".6" stroke-width="13"/>`)}
    ${list.map((p) => svg`<path d=${p.d} class="line" stroke=${p.color} stroke-width="9"/>`)}
    ${list.map((p) => svg`<path d=${p.d} class="line" stroke="#fff" stroke-opacity=".3" stroke-width="2.4" transform="translate(-1.6,-1.6)"/>`)}
    ${list.map((p) => (p.flowing && display.animation
      ? svg`<path d=${p.d} class="line water" stroke="#fff" stroke-opacity=".6" stroke-width="4"/>` : nothing))}`;
  const pipe = (d: string, color: string, flowing?: boolean): Part => pipes([{ d, color, flowing }]);

  const caption = (t: string | undefined, x: number, y: number, anchor: Anchor, room: number): Part =>
    t ? svg`<text x=${x} y=${y} text-anchor=${anchor} class="caption" style=${`font-size:${fit(t, S, room)}px`}>${t}</text>` : nothing;

  const reading = (v: ValueConfig | undefined, x: number, y: number, wanted: number, anchor: Anchor, room: number, cls = 'value', fill = ''): Part => {
    const t = valueText(hass, v);
    if (!t || !v) return nothing;
    const size = fit(t, wanted, room);
    const w = textWidth(t, size);
    const left = anchor === 'start' ? x : anchor === 'end' ? x - w : x - w / 2;
    const press = (e: KeyboardEvent) => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      e.preventDefault();
      onTap(v);
    };
    return svg`<g class="tap" role="button" tabindex="0" @click=${() => onTap(v)} @keydown=${press}>
      <rect x=${left - 8} y=${y - size - 4} width=${w + 16} height=${size + 14} fill="transparent"/>
      <text x=${x} y=${y} text-anchor=${anchor} class=${cls} style=${`font-size:${size}px;${fill ? `fill:${fill}` : ''}`}>${t}</text></g>`;
  };

  const pump = (x: number, y: number, on: boolean | undefined, alert = false): Part => svg`
    <circle cx=${x} cy=${y} r=${pumpRadius} fill="#1c1f23" stroke="#7b838a" stroke-width="2"/>
    <path transform=${`translate(${x},${y}) scale(${pumpRadius / 17}) translate(-12,-12)`} d=${PUMP} fill=${alert ? RED : on ? GREEN : '#9aa3ab'}/>`;

  /** Three-way valve; `side` adds the port towards the return pipe. */
  const valve = (x: number, y: number, side = false): Part => svg`<g transform=${`translate(${x},${y})`}>
    <circle r=${side ? 19 : 22} fill="#1c1f23" stroke="#aeb6bd" stroke-width="2.5"/>
    <path d=${`M -9 -12 H 9 L 0 0 Z M -9 12 H 9 L 0 0 Z${side ? ' M 12 -8 V 8 L 0 0 Z' : ''}`} fill="#dfe4e8"/></g>`;

  return { hass, c, view, L, M, S, pumpRadius, textWidth, fit, temp, backColor, pipes, pipe, caption, reading, pump, valve };
}
