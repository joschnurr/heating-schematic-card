import { html, nothing, svg, type TemplateResult } from 'lit';
import { NO_VALUE } from './color.ts';
import type { FullConfig } from './config.ts';
import { consumers, manifold, manifoldHeight, singleCircuit } from './consumers.ts';
import { generatorOn, generatorsPart, shownGenerators } from './generators.ts';
import { isRunning, pressureLevel, valvePosition } from './model.ts';
import { createPen, GREEN, RED, YELLOW, type Part, type Tap } from './pen.ts';
import type { Hass } from './types.ts';

const TANK = 'M 463 212 A 87 52 0 0 1 637 212 V 478 A 87 52 0 0 1 463 478 Z';

const defs = svg`<defs>
  <linearGradient id="alu" x2="1" y2="1"><stop stop-color="#f1f4f7"/><stop offset=".5" stop-color="#8d969f"/><stop offset="1" stop-color="#d5dade"/></linearGradient>
  <linearGradient id="shell"><stop stop-color="#565d64"/><stop offset=".22" stop-color="#d3d8dc"/><stop offset=".55" stop-color="#98a0a8"/><stop offset="1" stop-color="#3b4147"/></linearGradient>
  <linearGradient id="round"><stop stop-opacity=".5"/><stop offset=".2" stop-color="#fff" stop-opacity=".3"/><stop offset=".36" stop-color="#fff" stop-opacity=".04"/><stop offset=".7" stop-opacity=".08"/><stop offset="1" stop-opacity=".55"/></linearGradient>
  <linearGradient id="ground" x2="0" y2="1"><stop stop-color="#4a4038"/><stop offset="1" stop-color="#2e2823"/></linearGradient>
  <radialGradient id="sun"><stop stop-color="#fff3b0"/><stop offset=".6" stop-color="#ffd12e"/><stop offset="1" stop-color="#ff9f0a"/></radialGradient>
  <radialGradient id="halo"><stop offset=".3" stop-color="#ffd12e" stop-opacity=".45"/><stop offset="1" stop-color="#ffd12e" stop-opacity="0"/></radialGradient>
</defs>`;

/** Draws the system 1000 units wide (1240 with a second generator); `width` is the real card width in px and keeps texts readable. */
export function scene(hass: Hass | undefined, c: FullConfig, width: number, onTap: Tap): TemplateResult {
  const { solar, tank, pressure } = c;
  const view = c.generator_1.show && c.generator_2.show ? 1240 : 1000;
  const pen = createPen(hass, c, view, width, onTap);
  const { L, M, S, pumpRadius, temp, backColor, pipe, caption, reading, pump, valve } = pen;
  const generators = shownGenerators(pen);
  const rods = generators.filter((g) => g.type === 'heating_rod');
  const crossing = generators.length > rods.length;

  const solarPart = (): Part => {
    if (!solar.show) return nothing;
    const color = temp(solar.temperature);
    const on = isRunning(hass, solar.pump, solar.temperature?.entity, solar.return?.entity);
    const position = c.valve.show ? valvePosition(hass, c.valve) : 'bottom';
    const count = Math.min(4, Math.max(1, Math.round(Number(solar.modules) || 3)));
    const step = 246 / count;
    const w = step - 6;
    const tubes = Math.max(2, Math.floor((w - 11) / 13));
    const first = (w - (tubes - 1) * 13) / 2;
    const module = (x: number) => svg`<g transform=${`translate(${x},0)`}>
      <rect width=${w} height="104" rx="5" fill="#0b1322" stroke="url(#alu)" stroke-width="4"/>
      <rect x="3" y="3" width=${w - 6} height="98" rx="3" fill=${color} fill-opacity=".22"/>
      ${Array.from({ length: tubes }, (_, i) => svg`<path d=${`M ${first + i * 13} 12 V 92`} stroke=${color} stroke-width="6" stroke-linecap="round"/>
        <path d=${`M ${first - 1.5 + i * 13} 12 V 92`} stroke="#fff" stroke-opacity=".35" stroke-width="1.2"/>`)}
      <path d=${`M 3 3 H ${w * 0.6} L ${w * 0.24} 101 H 3 Z`} fill="#fff" fill-opacity=".1"/></g>`;
    const branch = (at: 'top' | 'bottom') => {
      const active = position === at;
      return pipe(at === 'top' ? 'M 375 250 H 463' : 'M 375 262 V 445 H 463', active ? color : NO_VALUE, active && on);
    };
    const maxY = 30 + L + S + 6;
    return svg`
      ${solar.sun ? svg`<circle cx="60" cy="62" r="54" fill="url(#halo)"/><circle cx="60" cy="62" r="24" fill="url(#sun)"/>` : nothing}
      ${pipe('M 463 505 H 190 V 125', backColor(solar.return), on)}
      ${c.valve.show ? [branch('top'), branch('bottom'), pipe('M 350 92 H 375 V 250', color, on)] : pipe('M 350 92 H 375 V 445 H 463', color, on)}
      <g transform="translate(130,30) skewX(-10)">${Array.from({ length: count }, (_, i) => module(i * step))}</g>
      ${c.valve.show ? svg`${valve(375, 250)}
        ${caption(position && (position === 'top' ? c.valve.label_top : c.valve.label_bottom), 360, 222, 'end', 160)}` : nothing}
      ${caption(solar.name, 206, 138 + S, 'start', 158)}
      ${reading(solar.temperature, 400, 28 + L * 0.8, L, 'start', 260)}
      ${reading(solar.maximum, 400, maxY - 8, S, 'start', 585, 'minor')}
      ${reading(solar.power, 12, 146 + M, M, 'start', 165)}
      ${reading(solar.return, 320, 516 + S, S, 'middle', 250, 'minor')}
      ${solar.pump?.show ? svg`${pump(190, 324, on)}
        ${caption(solar.pump.label, 184 - pumpRadius, 318, 'end', 176 - pumpRadius)}
        ${reading(solar.pump.speed, 184 - pumpRadius, 324 + S, S, 'end', 176 - pumpRadius, 'minor')}` : nothing}`;
  };

  const tankPart = (): Part => {
    const count = Math.min(4, Math.max(1, Math.round(Number(tank.sensors) || 2)));
    const sensors = [tank.sensor_1, tank.sensor_2, tank.sensor_3, tank.sensor_4].slice(0, count);
    const y = (i: number) => (count === 1 ? 345 : 240 + (i * 216) / (count - 1));
    return svg`
      <linearGradient id="water" gradientUnits="userSpaceOnUse" x1="0" y1="160" x2="0" y2="530">
        ${sensors.map((s, i) => svg`<stop offset=${(y(i) - 160) / 370} stop-color=${temp(s)}/>`)}</linearGradient>
      <ellipse cx="550" cy="556" rx="92" ry="9" fill="#000" fill-opacity=".35"/>
      <rect x="485" y="525" width="16" height="29" rx="3" fill="#444b52"/><rect x="599" y="525" width="16" height="29" rx="3" fill="#444b52"/>
      <path d="M 453 208 A 97 60 0 0 1 647 208 V 482 A 97 60 0 0 1 453 482 Z" fill="url(#shell)"/>
      <path d=${TANK} fill="url(#water)"/><path d=${TANK} fill="url(#round)" stroke="#000" stroke-opacity=".5" stroke-width="2"/>
      ${rods.length ? svg`<path d="M 637 300 H 512" class="line" stroke="#000" stroke-opacity=".45" stroke-width="13"/>
        <path d="M 637 300 H 512" class="line" stroke=${rods.some((g) => generatorOn(pen, g)) ? '#ff5a1f' : '#9aa3ab'} stroke-width="8"/>
        <rect x="634" y="285" width="18" height="30" rx="4" fill="#444b52" stroke="#aeb6bd" stroke-width="2"/>` : nothing}
      <path d="M 478 196 A 74 38 0 0 1 560 171" class="line" stroke="#fff" stroke-opacity=".55" stroke-width="5"/>
      ${tank.scale ? svg`<g stroke="#fff" stroke-opacity=".5" stroke-width="2">${Array.from({ length: 9 }, (_, i) =>
        svg`<path d=${`M ${i % 2 ? 618 : 610} ${225 + i * 30} H 630`}/>`)}</g>` : nothing}
      ${caption(tank.name, 550, 138, 'middle', 340)}
      ${sensors.map((s, i) => reading(s, 550, y(i) + L * 0.35, L, 'middle', 160, 'onColor'))}`;
  };

  const list = consumers([c.circuit_1, c.circuit_2], c.hot_water);
  const single = list.length === 1 && !c.hot_water.show;
  const height = !list.length ? 600 : single ? 775 : manifoldHeight(pen, list);
  const level = pressureLevel(hass, pressure);
  const pressureColor = level === 'ok' ? GREEN : level === 'warning' ? YELLOW : level === 'alarm' ? RED : '';
  // Pipes of the consumers run behind the tank feet, everything else in drawing order from back to front.
  return html`<svg viewBox=${`0 0 ${view} ${height}`} xmlns="http://www.w3.org/2000/svg">${defs}
    ${solarPart()}${generatorsPart(pen)}
    ${!list.length ? nothing : single ? singleCircuit(pen, c.circuit_1.show ? c.circuit_1 : c.circuit_2, crossing) : manifold(pen, list, crossing)}${tankPart()}
    ${pressure.show ? reading(pressure.value, view - 15, 22 + M * 0.8, M, 'end', 320, 'value', pressureColor) : nothing}</svg>`;
}
