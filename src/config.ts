import { cleanScale, DEFAULT_COLORS } from './color.ts';
import { text } from './i18n.ts';
import type { CardConfig, CircuitConfig, GeneratorConfig, GeneratorType, PumpConfig, ValueConfig } from './types.ts';

type Plain = Record<string, any>;
const isPlain = (v: unknown): v is Plain => typeof v === 'object' && v !== null && !Array.isArray(v);

/** Keys whose value is a text in the drawing: cleared means hidden, not "use the default". */
const LABELS = new Set(['name', 'label', 'label_top', 'label_bottom']);

export type FullConfig = Required<Omit<CardConfig, 'title'>> & { title?: string };

const GENERATORS = ['wood', 'pellet', 'gas', 'oil', 'heat_pump', 'heating_rod'] as const;

/** Defaults in the given language; the default name of a part follows its type in `config`. */
export function defaults(language?: string, config?: Partial<CardConfig>): FullConfig {
  const t = (key: Parameters<typeof text>[0]) => text(key, language);
  const value = (label = ''): ValueConfig => ({ show: true, label });
  const pump = (label = ''): PumpConfig => ({ show: true, label, speed: value() });
  const generator = (key: 'generator_1' | 'generator_2', type: GeneratorType, show: boolean): GeneratorConfig => ({
    show, type, name: t(GENERATORS.find((g) => g === config?.[key]?.type) ?? type),
    temperature: value(), flow: value(t('to_tank')), return: value(), power: value(), pump: pump(),
  });
  const circuit = (key: 'circuit_1' | 'circuit_2', type: 'floor' | 'radiator', show: boolean): CircuitConfig => {
    const own = config?.[key]?.type;
    return { show, type, name: t(own === 'floor' || own === 'radiator' ? own : type), flow: value(t('flow')), return: value(t('return')),
      pump: { ...pump(), show: false }, mixer: { show: false, position: value() } };
  };
  return {
    type: 'custom:heating-schematic-card',
    solar: {
      show: true, name: t('collector'), sun: true, modules: 3, temperature: value(), maximum: value(t('max')), power: value(),
      return: value(), pump: pump(t('solar_pump')),
    },
    valve: { show: true, state_top: 'on', state_bottom: 'off', label_top: t('top'), label_bottom: t('bottom') },
    tank: { name: t('tank'), scale: true, sensors: 2, sensor_1: value(), sensor_2: value(), sensor_3: value(), sensor_4: value() },
    generator_1: generator('generator_1', 'wood', true),
    generator_2: generator('generator_2', 'gas', false),
    circuit_1: circuit('circuit_1', 'floor', true),
    circuit_2: circuit('circuit_2', 'radiator', false),
    hot_water: { show: false, type: 'cylinder', name: t('hot_water'), temperature: value(), pump: pump() },
    pressure: { show: true, value: value(t('pressure')), low_warning: 1, low_alarm: 0.8, high_alarm: 3 },
    display: { font_scale: 1, animation: true, background: true, return_by_temperature: false, return_color: '#2f86d6' },
    colors: DEFAULT_COLORS,
  };
}

function merge(base: any, over: any): any {
  if (isPlain(base)) {
    if (!isPlain(over)) return base;
    const out: Plain = { ...base };
    for (const [k, v] of Object.entries(over)) if (v !== undefined && v !== null) out[k] = k in base ? merge(base[k], v) : v;
    return out;
  }
  return over;
}

/** User config completed with all defaults. */
export function resolve(config: CardConfig, language?: string): FullConfig {
  const full = merge(defaults(language, config), config) as FullConfig;
  return { ...full, colors: cleanScale(config.colors) };
}

export function validate(config: unknown): asserts config is CardConfig {
  if (!isPlain(config)) throw new Error('Invalid configuration');
  for (const key of ['solar', 'valve', 'tank', 'generator_1', 'generator_2', 'circuit_1', 'circuit_2', 'hot_water', 'pressure', 'display']) {
    if (config[key] !== undefined && config[key] !== null && !isPlain(config[key])) throw new Error(`"${key}" must contain settings`);
  }
  if (config.colors !== undefined && !Array.isArray(config.colors)) throw new Error('"colors" must be a list');
}

/** Form data to save: a default name follows a changed type, own names stay. */
export function changes(edited: Partial<CardConfig>, before: Partial<CardConfig>, language?: string): Partial<CardConfig> {
  const next = defaults(language, edited);
  const old = defaults(language, before);
  const form: Plain = { ...edited };
  for (const key of ['generator_1', 'generator_2', 'circuit_1', 'circuit_2'] as const) {
    if (form[key]?.name === old[key].name) form[key] = { ...form[key], name: next[key].name };
  }
  const base: Plain = Object.fromEntries(Object.entries(next).filter(([k]) => k in form));
  return prune(form, base);
}

/** Reduces edited form data to what differs from the defaults, so the saved YAML stays short. */
export function prune(edited: any, base: any): any {
  const out: Plain = {};
  for (const key of new Set([...Object.keys(base), ...Object.keys(edited)])) {
    let v = edited[key];
    const b = base[key];
    if (LABELS.has(key) && (v === undefined || v === null)) v = '';
    if (v === undefined || v === null || (v === '' && b === undefined)) continue;
    if (isPlain(v) && isPlain(b)) {
      const inner = prune(v, b);
      if (Object.keys(inner).length) out[key] = inner;
    } else if (JSON.stringify(v) !== JSON.stringify(b)) out[key] = v;
  }
  return out;
}
