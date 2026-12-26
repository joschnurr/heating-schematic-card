import assert from 'node:assert/strict';
import { test } from 'node:test';
import { cleanScale, colorFor, DEFAULT_COLORS, NO_VALUE } from '../src/color.ts';
import { changes, defaults, prune, resolve, validate } from '../src/config.ts';
import { celsiusOf, isRunning, pressureLevel, valueText, valvePosition } from '../src/model.ts';

const hass = (states: Record<string, [string, string?]>, language = 'de') => ({
  language,
  states: Object.fromEntries(Object.entries(states).map(([id, [state, unit]]) =>
    [id, { entity_id: id, state, attributes: unit ? { unit_of_measurement: unit } : {} }])),
});
const type = 'custom:heating-schematic-card';

test('colour scale: ends, stops, blending and missing values', () => {
  assert.equal(colorFor(-20, DEFAULT_COLORS), '#1e63e9');
  assert.equal(colorFor(67, DEFAULT_COLORS), '#e8261c');
  assert.equal(colorFor(140, DEFAULT_COLORS), '#c2006b');
  assert.equal(colorFor(5, [{ temperature: 0, color: '#000000' }, { temperature: 10, color: '#ffffff' }]), '#808080');
  assert.equal(colorFor(undefined, DEFAULT_COLORS), NO_VALUE);
  assert.equal(colorFor(NaN, DEFAULT_COLORS), NO_VALUE);
});

test('colour scale: unusable input falls back, unsorted input is sorted', () => {
  assert.equal(cleanScale(undefined), DEFAULT_COLORS);
  assert.equal(cleanScale([{ temperature: 'x', color: 'red' }, null]), DEFAULT_COLORS);
  assert.deepEqual(cleanScale([{ temperature: 50, color: '#ff0000' }, { temperature: 10, color: '#0000ff' }]).map((s) => s.temperature), [10, 50]);
});

test('config: defaults follow the language, own and empty labels win', () => {
  assert.equal(resolve({ type }, 'de').tank.name, 'Pufferspeicher');
  assert.equal(resolve({ type }, 'fr').tank.name, 'Buffer tank');
  const c = resolve({ type, tank: { name: '' }, circuit_1: { show: false, flow: { label: 'VL' } } }, 'de');
  assert.equal(c.tank.name, '');
  assert.equal(c.circuit_1.show, false);
  assert.equal(c.circuit_1.flow?.label, 'VL');
  assert.equal(c.circuit_1.return?.label, 'Rücklauf');
});

test('config: null sections from empty YAML keys do not break the card', () => {
  assert.doesNotThrow(() => validate({ type, solar: null }));
  assert.equal(resolve({ type, solar: null } as any).solar.modules, 3);
  assert.throws(() => validate({ type, solar: true }), /solar/);
  assert.throws(() => validate({ type, colors: 'red' }), /colors/);
});

test('config: prune stores only changes, a cleared label stays hidden', () => {
  const base = defaults('de');
  assert.deepEqual(prune(structuredClone(base), base), {});
  const form: any = structuredClone(base);
  form.tank.name = undefined;
  form.solar.temperature.entity = 'sensor.a';
  form.circuit_1.show = false;
  const saved = prune(form, base);
  assert.deepEqual(saved, { solar: { temperature: { entity: 'sensor.a' } }, tank: { name: '' }, circuit_1: { show: false } });
  assert.equal(resolve({ type, ...saved }, 'de').tank.name, '');
});

test('values: label, decimals, dead and missing entities', () => {
  const h = hass({ 'sensor.a': ['41.26', '°C'], 'sensor.b': ['unavailable', '°C'] });
  assert.equal(valueText(h, { entity: 'sensor.a', label: 'Vorlauf', decimals: 1 }), 'Vorlauf 41,3 °C');
  assert.equal(valueText(h, { entity: 'sensor.a' }), '41.26 °C');
  assert.equal(valueText(h, { entity: 'sensor.b', label: '' }), '–');
  assert.equal(valueText(h, { entity: 'sensor.weg' }), '–');
  assert.equal(valueText(h, { entity: 'sensor.a', show: false }), undefined);
  assert.equal(valueText(h, {}), undefined);
});

test('fahrenheit is converted for the colours', () => {
  assert.equal(celsiusOf(hass({ 'sensor.f': ['212', '°F'] }), 'sensor.f'), 100);
});

test('pump: switch, number, temperature difference, unknown', () => {
  const h = hass({ 'switch.p': ['on'], 'sensor.speed': ['0', '%'], 'sensor.v': ['40', '°C'], 'sensor.r': ['33', '°C'], 'switch.x': ['unavailable'] });
  assert.equal(isRunning(h, { entity: 'switch.p' }), true);
  assert.equal(isRunning(h, { entity: 'sensor.speed' }), false);
  assert.equal(isRunning(h, { delta: 5 }, 'sensor.v', 'sensor.r'), true);
  assert.equal(isRunning(h, { delta: 8 }, 'sensor.v', 'sensor.r'), false);
  assert.equal(isRunning(h, { entity: 'switch.x' }), undefined);
  assert.equal(isRunning(h, {}), undefined);
});

test('valve: free states, YAML booleans, unknown state', () => {
  const h = hass({ 'sensor.v': ['oben laden'], 'switch.v': ['off'], 'sensor.w': ['fährt'] });
  assert.equal(valvePosition(h, { entity: 'sensor.v', state_top: 'oben laden', state_bottom: 'unten laden' }), 'top');
  assert.equal(valvePosition(h, { entity: 'switch.v', state_top: true as any, state_bottom: false as any }), 'bottom');
  assert.equal(valvePosition(h, { entity: 'sensor.w', state_top: 'a', state_bottom: 'b' }), undefined);
});

test('pressure levels', () => {
  const at = (n: string) => pressureLevel(hass({ 'sensor.p': [n, 'bar'] }), { value: { entity: 'sensor.p' }, low_warning: 1, low_alarm: 0.8, high_alarm: 3 });
  assert.deepEqual(['0.7', '0.9', '1.0', '2.9', '3.0', 'unknown'].map(at), ['alarm', 'warning', 'ok', 'ok', 'alarm', undefined]);
});

test('type: the default name follows it, own names stay, unknown types fall back', () => {
  assert.equal(resolve({ type, generator_1: { type: 'heat_pump' } }, 'de').generator_1.name, 'Wärmepumpe');
  assert.equal(resolve({ type, generator_1: { type: 'nope' as any } }, 'de').generator_1.name, 'Holzofen');
  assert.equal(resolve({ type }, 'de').generator_2.show, false);
  const form: any = structuredClone(resolve({ type }, 'de'));
  delete form.type;
  form.generator_1.type = 'gas';
  assert.deepEqual(changes(form, { type }, 'de'), { generator_1: { type: 'gas' } });
  form.generator_1.name = 'Keller';
  assert.deepEqual(changes(form, { type }, 'de'), { generator_1: { type: 'gas', name: 'Keller' } });
});
