import { nothing, svg } from 'lit';
import { isRunning } from './model.ts';
import type { Part, Pen, Pipe } from './pen.ts';
import type { CircuitConfig, HotWaterConfig, ValueConfig } from './types.ts';

const HOP = 16;

/** Floor heating seen in perspective: slab with a pipe that starts at `from` and leaves at `to`. */
function floor(p: Pen, id: string, left: number, right: number, from: number, to: number, y: number, hot: string, cool: string, on?: boolean): Part {
  const slab = `M ${left + 25} ${y} H ${right - 25} L ${right} ${y + 108} H ${left} Z`;
  // first run starts towards the far side, seen from the leaving pipe
  const [a, b] = from > to ? [left + 40, right - 40] : [right - 40, left + 40];
  const s = from > to ? 1 : -1;
  const turn = (x: number, dir: number, y1: number) => `H ${x + 15 * dir} Q ${x} ${y1} ${x} ${y1 + 12} Q ${x} ${y1 + 24} ${x + 15 * dir} ${y1 + 24}`;
  const coil = `M ${from} ${y + 20} ${turn(a, s, y + 20)} ${turn(b, -s, y + 44)} ${turn(a, s, y + 68)} H ${to}`;
  return svg`
    <linearGradient id=${id} gradientUnits="userSpaceOnUse" x1="0" y1=${y + 20} x2="0" y2=${y + 92}><stop stop-color=${hot}/><stop offset="1" stop-color=${cool}/></linearGradient>
    <path d=${slab} fill="url(#ground)" stroke="url(#alu)" stroke-width="3" stroke-linejoin="round"/>
    <path d=${slab} fill=${hot} fill-opacity=".16"/>${p.pipe(coil, `url(#${id})`, on)}`;
}

function radiator(id: string, x: number, y: number, w: number, h: number, hot: string, cool: string): Part {
  const n = Math.max(4, Math.round(w / 27));
  const step = w / n;
  return svg`
    <linearGradient id=${id} x2="0" y2="1"><stop stop-color=${hot}/><stop offset="1" stop-color=${cool}/></linearGradient>
    <g stroke="#000" stroke-opacity=".5" stroke-width="2">
      <rect x=${x - 4} y=${y + 12} width=${w + 8} height="11" rx="5" fill=${hot}/><rect x=${x - 4} y=${y + h - 23} width=${w + 8} height="11" rx="5" fill=${cool}/>
      ${Array.from({ length: n }, (_, i) => svg`<rect x=${x + i * step + 2} y=${y} width=${step - 4} height=${h} rx="8" fill=${`url(#${id})`}/>`)}</g>
    <g stroke="#fff" stroke-opacity=".4" stroke-width="3" stroke-linecap="round">${Array.from({ length: n }, (_, i) =>
      svg`<path d=${`M ${x + i * step + step * 0.32} ${y + 12} V ${y + h - 12}`}/>`)}</g>`;
}

/** One circuit alone hangs directly below the tank. */
export function singleCircuit(p: Pen, circuit: CircuitConfig, crossing: boolean): Part {
  const { M, S } = p;
  const on = isRunning(p.hass, circuit.pump, circuit.flow?.entity, circuit.return?.entity);
  const hot = p.temp(circuit.flow);
  const cool = p.temp(circuit.return?.entity ? circuit.return : circuit.flow);
  const isRadiator = circuit.type === 'radiator';
  const mixer = circuit.mixer?.show;
  const side = Math.max(692, circuit.pump?.show ? 684 + p.pumpRadius : 0, mixer ? 704 : 0);
  const end = isRadiator ? 662 : 668;
  return svg`
    ${isRadiator ? nothing : floor(p, 'body0', 245, 800, 676, 590, 648, hot, cool, on)}
    ${p.pipe('M 590 646 V 545', cool, on)}
    ${mixer ? p.pipe('M 590 624 H 676', cool, on) : nothing}
    ${p.pipe(crossing ? `M 637 380 H 676 V 464 A ${HOP} ${HOP} 0 0 1 676 496 V ${end}` : `M 637 380 H 676 V ${end}`, hot, on)}
    ${isRadiator ? radiator('body0', 455, 652, 356, 108, hot, cool) : nothing}
    ${p.caption(circuit.name, isRadiator ? 438 : 236, 712, 'end', isRadiator ? 425 : 228)}
    ${p.reading(circuit.flow, side, 612, M, 'start', 985 - side)}
    ${p.reading(circuit.return, 574, 612, M, 'end', 560)}
    ${mixer ? p.valve(676, 624, true) : nothing}
    ${mixer ? p.reading(circuit.mixer?.position, side, 616 + S, Math.min(S, 27), 'start', 985 - side, 'minor') : nothing}
    ${circuit.pump?.show ? svg`${p.pump(676, 556, on)}${p.caption(circuit.pump.label, side, 606 - M, 'start', 985 - side)}` : nothing}`;
}

interface Consumer {
  kind: string;
  name?: string;
  flow?: ValueConfig;
  back?: ValueConfig;
  inside?: ValueConfig;
  below: (ValueConfig | undefined)[];
  pump?: CircuitConfig['pump'];
  mixer?: CircuitConfig['mixer'];
}

export function consumers(circuits: CircuitConfig[], water: HotWaterConfig): Consumer[] {
  const list: Consumer[] = circuits.filter((c) => c.show).map((c) => ({
    kind: c.type === 'radiator' ? 'radiator' : 'floor', name: c.name, flow: c.flow, back: c.return, below: [c.flow, c.return], pump: c.pump, mixer: c.mixer,
  }));
  if (water.show) {
    const fresh = water.type === 'fresh';
    list.push({ kind: fresh ? 'fresh' : 'cylinder', name: water.name, inside: fresh ? undefined : water.temperature, below: fresh ? [water.temperature] : [], pump: water.pump });
  }
  return list;
}

const BODY = 790;
export const manifoldHeight = (p: Pen, list: Consumer[]) =>
  BODY + 108 + p.S + 20 + Math.max(...list.map((c) => c.below.filter((v) => v?.entity && v.show !== false).length)) * (p.M + 8);

/** Several consumers hang side by side on a flow and a return manifold. */
export function manifold(p: Pen, list: Consumer[], crossing: boolean): Part {
  const { S, M, L } = p;
  const slot = p.view / list.length;
  const supply = p.temp(p.c.tank.sensor_1);
  const items = list.map((c, i) => {
    const x = slot * (i + 0.5);
    const on = isRunning(p.hass, c.pump, c.flow?.entity, c.back?.entity);
    const hot = c.flow?.entity ? p.temp(c.flow) : supply;
    return { ...c, x, on, hot, cool: c.back?.entity ? p.temp(c.back) : p.backColor(), in: x - 45, out: x + 45, end: BODY + (c.kind === 'floor' ? 20 : 6) };
  });
  const any = items.some((c) => c.on);
  const first = items[0];
  const last = items[items.length - 1];
  const back = (items.find((c) => c.on) ?? first).cool;
  const cold: Pipe[] = [
    ...items.map((c) => ({ d: `M ${c.out} ${BODY + 6} V 640`, color: c.cool, flowing: c.on })),
    ...items.filter((c) => c.mixer?.show).map((c) => ({ d: `M ${c.out} 692 H ${c.in}`, color: c.cool, flowing: c.on })),
    { d: `M ${last.out} 640 H 590`, color: back, flowing: last.on },
    ...(first.out < 590 ? [{ d: `M ${first.out} 640 H 590`, color: back, flowing: first.on }] : []),
    { d: 'M 590 640 V 545', color: back, flowing: any },
  ];
  const warm: Pipe[] = [
    ...items.map((c) => {
      const covered = c.in > Math.min(first.out, 590) && c.in < Math.max(last.out, 590);
      return { d: `M ${c.in} 600 ${covered ? `V ${640 - HOP} A ${HOP} ${HOP} 0 0 1 ${c.in} ${640 + HOP}` : ''} V ${c.mixer?.show ? 692 : c.end}`, color: supply, flowing: c.on };
    }),
    ...items.filter((c) => c.mixer?.show).map((c) => ({ d: `M ${c.in} 692 V ${c.end}`, color: c.hot, flowing: c.on })),
    ...(last.in > 676 ? [{ d: `M 676 600 H ${last.in}`, color: supply, flowing: last.on }] : []),
    ...(first.in < 676 ? [{ d: `M 676 600 H ${first.in}`, color: supply, flowing: first.on }] : []),
    { d: crossing ? `M 637 380 H 676 V 464 A ${HOP} ${HOP} 0 0 1 676 496 V 600` : 'M 637 380 H 676 V 600', color: supply, flowing: any },
  ];
  const half = Math.min(slot / 2 - 14, 270);
  const body = (c: (typeof items)[number], i: number): Part => {
    if (c.kind === 'floor') return floor(p, `body${i}`, c.x - half, c.x + half, c.in, c.out, BODY, c.hot, c.cool, c.on);
    if (c.kind === 'radiator') return radiator(`body${i}`, c.x - Math.min(half, 160), BODY, 2 * Math.min(half, 160), 108, c.hot, c.cool);
    if (c.kind === 'fresh') {
      return svg`<rect x=${c.x - 75} y=${BODY} width="150" height="108" rx="10" fill="#2a2e33" stroke="url(#alu)" stroke-width="4"/>
        <g class="line" stroke-width="5"><path d=${`M ${c.in} ${BODY + 12} v 18 l 24 12 l -24 12 l 24 12 l -24 12 v 16`} stroke=${supply}/>
        <path d=${`M ${c.out} ${BODY + 12} v 18 l -24 12 l 24 12 l -24 12 l 24 12 v 16`} stroke=${c.cool}/></g>
        <path d=${`M ${c.x} ${BODY + 36} c 12 18 14 22 14 28 a 14 14 0 0 1 -28 0 c 0 -6 2 -10 14 -28 z`} fill="#4fc3f7"/>`;
    }
    const y = BODY - 12;
    return svg`<path d=${`M ${c.x - 76} ${y + 28} a 76 28 0 0 1 152 0 v 66 a 76 28 0 0 1 -152 0 z`} fill="url(#shell)"/>
      <path d=${`M ${c.x - 69} ${y + 30} a 69 23 0 0 1 138 0 v 62 a 69 23 0 0 1 -138 0 z`} fill=${p.temp(c.inside)}/>
      <path d=${`M ${c.x - 69} ${y + 30} a 69 23 0 0 1 138 0 v 62 a 69 23 0 0 1 -138 0 z`} fill="url(#round)"/>
      ${p.reading(c.inside, c.x, y + 61 + L * 0.35, L, 'middle', 128, 'onColor')}`;
  };
  return svg`${items.map((c, i) => (c.kind === 'floor' ? body(c, i) : nothing))}${p.pipes(cold)}${p.pipes(warm)}
    ${items.map((c, i) => {
      const room = c.in - (c.x - slot / 2) - p.pumpRadius - 12;
      const below = c.below.filter((v) => v?.entity && v.show !== false);
      return svg`${c.kind === 'floor' ? nothing : body(c, i)}
        ${c.mixer?.show ? svg`${p.valve(c.in, 692, true)}${p.reading(c.mixer.position, c.in - p.pumpRadius - 6, 692 + S * 0.35, S, 'end', room, 'minor')}` : nothing}
        ${c.pump?.show ? svg`${p.pump(c.in, 744, c.on)}${p.caption(c.pump.label, c.in - p.pumpRadius - 6, 744 + S * 0.35, 'end', room)}` : nothing}
        ${p.caption(c.name, c.x, BODY + 114 + S, 'middle', slot - 20)}
        ${below.map((v, n) => p.reading(v, c.x, BODY + 118 + S + (n + 1) * (M + 8) - 4, M, 'middle', slot - 20))}`;
    })}`;
}
