import type { Hass, HassEntity, PressureConfig, PumpConfig, ValueConfig, ValveConfig } from './types.ts';

const DEAD = new Set(['unavailable', 'unknown', '']);

export function entityOf(hass: Hass | undefined, id?: string): HassEntity | undefined {
  const e = id ? hass?.states[id] : undefined;
  return e && !DEAD.has(e.state) ? e : undefined;
}

export function numberOf(hass: Hass | undefined, id?: string): number | undefined {
  const e = entityOf(hass, id);
  const n = e ? Number(e.state) : NaN;
  return Number.isFinite(n) ? n : undefined;
}

export function celsiusOf(hass: Hass | undefined, id?: string): number | undefined {
  const n = numberOf(hass, id);
  if (n === undefined) return undefined;
  return entityOf(hass, id)?.attributes.unit_of_measurement === '°F' ? ((n - 32) * 5) / 9 : n;
}

/** Text of a reading incl. label; undefined when nothing is to be drawn. */
export function valueText(hass: Hass | undefined, v?: ValueConfig): string | undefined {
  if (!v?.entity || v.show === false) return undefined;
  const e = entityOf(hass, v.entity);
  let shown = '–';
  if (e) {
    const n = Number(e.state);
    if (v.decimals !== undefined && Number.isFinite(n)) {
      const digits = Math.min(6, Math.max(0, Math.round(v.decimals)));
      const unit = e.attributes.unit_of_measurement;
      shown = new Intl.NumberFormat(hass?.locale?.language ?? hass?.language ?? 'en', {
        minimumFractionDigits: digits, maximumFractionDigits: digits,
      }).format(n) + (unit ? ` ${unit}` : '');
    } else {
      const unit = e.attributes.unit_of_measurement;
      shown = hass?.formatEntityState?.(e) ?? e.state + (unit ? ` ${unit}` : '');
    }
  }
  return v.label ? `${v.label} ${shown}` : shown;
}

const ON = new Set(['on', 'running', 'heat', 'heating', 'open', 'active', 'true']);

/** true/false, or undefined when it cannot be told. */
export function isRunning(hass: Hass | undefined, pump?: PumpConfig, flow?: string, back?: string): boolean | undefined {
  if (pump?.entity) {
    const e = entityOf(hass, pump.entity);
    if (!e) return undefined;
    const n = Number(e.state);
    return Number.isFinite(n) ? n > 0 : ON.has(e.state.toLowerCase());
  }
  if (pump?.delta !== undefined) {
    const f = celsiusOf(hass, flow);
    const r = celsiusOf(hass, back);
    if (f !== undefined && r !== undefined) return f - r >= pump.delta;
  }
  return undefined;
}

export function valvePosition(hass: Hass | undefined, valve?: ValveConfig): 'top' | 'bottom' | undefined {
  const s = entityOf(hass, valve?.entity)?.state;
  if (s === undefined) return undefined;
  // YAML turns an unquoted on/off into a boolean
  const wanted = (v: unknown) => (v === true ? 'on' : v === false ? 'off' : String(v));
  if (s === wanted(valve?.state_top)) return 'top';
  if (s === wanted(valve?.state_bottom)) return 'bottom';
  return undefined;
}

export function pressureLevel(hass: Hass | undefined, p?: PressureConfig): 'ok' | 'warning' | 'alarm' | undefined {
  const n = numberOf(hass, p?.value?.entity);
  if (n === undefined || !p) return undefined;
  if (n >= (p.high_alarm ?? Infinity) || n < (p.low_alarm ?? -Infinity)) return 'alarm';
  return n < (p.low_warning ?? -Infinity) ? 'warning' : 'ok';
}
