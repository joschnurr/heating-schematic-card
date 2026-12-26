import { nothing, svg } from 'lit';
import { entityOf, isRunning, valueText } from './model.ts';
import { RED, type Part, type Pen, type Pipe } from './pen.ts';
import type { GeneratorConfig, GeneratorType } from './types.ts';

const FLAME = 'M 0 35 C -30 21 -24 -3 -8 -29 C -2 -11 12 -11 8 -33 C 32 -7 32 23 0 35 Z';
const CORE = 'M 0 33 C -15 24 -10 11 -1 -1 C 4 9 16 15 0 33 Z';

/** Generators to draw; heating rods come last because their cable passes above the other one. */
export function shownGenerators(p: Pen): GeneratorConfig[] {
  const list = [p.c.generator_1, p.c.generator_2].filter((g) => g.show);
  return [...list.filter((g) => g.type !== 'heating_rod'), ...list.filter((g) => g.type === 'heating_rod')];
}

/** Running according to its own entity, otherwise when its pump runs. */
export function generatorOn(p: Pen, g: GeneratorConfig): boolean | undefined {
  if (g.active_entity) return isRunning(p.hass, { entity: g.active_entity });
  return isRunning(p.hass, g.pump, g.flow?.entity ?? g.temperature?.entity, g.return?.entity);
}

/** Symbol in the window of the generator, drawn around 0/0 in about 90 x 84 units. */
function symbol(type: GeneratorType | undefined, on: boolean | undefined, move: boolean): Part {
  const cls = on && move ? 'flame' : '';
  const flame = (outer: string, inner: string, transform = '') => svg`<g transform=${transform}><g class=${cls}>
    <path d=${FLAME} fill=${on ? outer : '#4b5259'}/><path d=${CORE} fill=${on ? inner : '#646c74'}/></g></g>`;
  switch (type) {
    case 'pellet':
      return svg`${flame('#ff7a29', '#ffd54a', 'translate(0,-10) scale(.8)')}
        <g fill="#b98a55">${[-30, -18, -6, 6, 18].map((x, i) => svg`<rect x=${x} y=${i % 2 ? 26 : 30} width="13" height="7" rx="3" transform=${`rotate(${i % 2 ? 18 : -12},${x},30)`}/>`)}</g>`;
    case 'gas':
      return svg`${[-25, 0, 25].map((x) => flame('#2f8df5', '#a8dcff', `translate(${x},${x ? 6 : 2}) scale(${x ? 0.55 : 0.7})`))}
        <rect x="-38" y="29" width="76" height="6" rx="3" fill="#8d969f"/>`;
    case 'oil':
      return svg`${flame('#ff7a29', '#ffd54a', 'translate(14,0) scale(.85)')}
        <path d="M -24 -14 C -12 4 -10 10 -10 16 A 14 14 0 0 1 -38 16 C -38 10 -36 4 -24 -14 Z" fill="#c9972b" stroke="#121416" stroke-width="2"/>`;
    case 'heat_pump':
      return svg`<circle r="37" fill="none" stroke="#8d969f" stroke-width="3"/>
        <g class=${on && move ? 'fan' : ''} fill=${on ? '#4fc3f7' : '#646c74'}>${[0, 120, 240].map((a) =>
          svg`<path transform=${`rotate(${a})`} d="M 0 -4 C -16 -12 -14 -32 2 -33 C 14 -30 12 -14 0 -4 Z"/>`)}</g><circle r="6" fill="#dfe4e8"/>`;
    case 'heating_rod':
      return svg`<path d="M 6 -36 L -20 6 H -3 L -8 36 L 20 -8 H 3 Z" fill=${on ? '#ffc21a' : '#646c74'} stroke-linejoin="round"/>`;
    default:
      return svg`<rect x="-32" y="26" width="64" height="9" rx="4" fill="#7a5230"/><rect x="-24" y="19" width="48" height="9" rx="4" fill="#94663d"/>
        ${flame('#ff7a29', '#ffd54a', 'translate(0,-8) scale(.92)')}`;
  }
}

export function generatorsPart(p: Pen): Part {
  const { S, M, L, c } = p;
  const list = shownGenerators(p);
  const two = list.length > 1;
  const wet: Pipe[] = [];
  const running = list.map((g) => isRunning(p.hass, g.pump, g.flow?.entity ?? g.temperature?.entity, g.return?.entity));
  const hot = (g: GeneratorConfig) => p.temp(g.flow?.entity ? g.flow : g.temperature);
  const isRod = (g: GeneratorConfig) => g.type === 'heating_rod';
  const [a, b] = list;
  if (b && !isRod(b)) {
    // shared pieces between the junctions and the tank take the look of whichever generator is running
    const lead = running[0] || !running[1] ? 0 : 1;
    const any = running[0] || running[1];
    wet.push({ d: 'M 1085 305 V 210 H 845', color: hot(b), flowing: running[1] }, { d: 'M 845 305 V 210', color: hot(a), flowing: running[0] },
      { d: 'M 845 210 H 637', color: hot(list[lead]), flowing: any }, { d: 'M 704 480 V 530 H 1110 V 495', color: p.backColor(b.return), flowing: running[1] },
      { d: 'M 704 480 H 795', color: p.backColor(a.return), flowing: running[0] }, { d: 'M 637 480 H 704', color: p.backColor(list[lead].return), flowing: any });
  } else if (a && !isRod(a)) {
    wet.push({ d: 'M 845 305 V 210 H 637', color: hot(a), flowing: running[0] }, { d: 'M 637 480 H 795', color: p.backColor(a.return), flowing: running[0] });
  }

  const box = (g: GeneratorConfig, i: number): Part => {
    const x = i * 240;
    const rod = isRod(g);
    const on = generatorOn(p, g);
    const alert = entityOf(p.hass, g.alert_entity)?.state === 'on';
    const t = valueText(p.hass, g.flow) ?? '';
    const room = two ? 280 : 330;
    const half = p.textWidth(t, p.fit(t, M, room)) / 2;
    const flowX = two ? (i ? 1090 : 800) : Math.min(990 - half, Math.max(770, 660 + half));
    const cable = i ? 'M 1035 330 H 992 V 238 H 690 V 300 H 652' : 'M 795 330 H 720 V 300 H 652';
    const pumpX = i ? 1003 : 743;
    const pumpY = i ? 530 : 480;
    return svg`
      ${rod ? svg`<path d=${cable} class="line" stroke="#000" stroke-opacity=".6" stroke-width="8"/>
        <path d=${cable} class="line" stroke=${on ? '#ffc21a' : '#8d969f'} stroke-width="4"/>` : nothing}
      <g transform=${`translate(${x},0)`}>
        <rect x="790" y="300" width="160" height="200" rx="14" fill="#2a2e33" stroke=${alert ? RED : 'url(#alu)'} stroke-width=${alert ? 6 : 4}/>
        <rect x="794" y="304" width="152" height="192" rx="11" fill=${p.temp(g.temperature)} fill-opacity=".9"/>
        <rect x="822" y="385" width="96" height="92" rx="10" fill="#121416" stroke="#cfd5da" stroke-width="3"/>
        <g transform="translate(870,431)">${symbol(g.type, on, c.display.animation !== false)}</g></g>
      ${two ? p.caption(g.name, x + 861, 286, 'start', i ? 370 - 240 : 125)
        : p.caption(g.name, 870, 508 + S, 'middle', !rod && g.pump?.show && g.pump.label ? 130 : 240)}
      ${two ? p.reading(g.power, i ? 1162 : 875, 542 + S, S, 'middle', 148, 'minor') : p.reading(g.power, 870, 512 + 2 * S, S, 'middle', 240, 'minor')}
      ${p.reading(g.temperature, x + 870, 330 + L * 0.8, L, 'middle', 146, 'onColor')}
      ${rod ? nothing : svg`${p.reading(g.flow, flowX, 188, M, 'middle', room)}
        ${i ? p.reading(g.return, 990, 498, S, 'middle', 74, 'minor') : p.reading(g.return, 780, 470 - p.pumpRadius, S, 'end', 92, 'minor')}
        ${g.pump?.show ? svg`${p.pump(pumpX, pumpY, running[i], alert)}
          ${p.caption(g.pump.label, pumpX, (two ? 534 : 484) + (i || !two ? p.pumpRadius : 8) + S, 'middle', two ? 100 : 118)}` : nothing}`}`;
  };
  return svg`${p.pipes(wet)}${list.map(box)}`;
}
