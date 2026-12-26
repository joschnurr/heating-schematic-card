import { css, html, LitElement, nothing } from 'lit';
import { cleanScale } from './color.ts';
import { changes, resolve } from './config.ts';
import { hasText, text, type TextKey } from './i18n.ts';
import type { CardConfig, ColorStop, Hass } from './types.ts';

type Field = Record<string, any>;

const field = (name: string, selector: Field): Field => ({ name, selector });
const toggle = (name: string) => field(name, { boolean: {} });
const label = (name = 'label') => field(name, { text: {} });
const entity = (name = 'entity', domain?: string[]) => field(name, { entity: domain ? { filter: [{ domain }] } : {} });
const number = (name: string, min: number, max: number, step = 1, mode = 'box') => field(name, { number: { min, max, step, mode } });
const group = (name: string, icon: string | undefined, schema: Field[]): Field => ({ name, type: 'expandable', icon, schema });

const NUMERIC = ['sensor', 'input_number', 'number'];
const value = (name: string, icon = 'mdi:numeric') => group(name, icon, [
  entity('entity', NUMERIC), label(), { ...toggle('show'), context: { kind: 'value' } }, number('decimals', 0, 3),
  field('tap_action', { ui_action: {} }),
]);
const pump = (extra: Field[] = []) => group('pump', 'mdi:pump', [toggle('show'), entity(), label(), number('delta', 0, 50, 0.5), ...extra]);

const schemaFor = (language?: string): Field[] => {
  const choice = (...types: TextKey[]) => field('type', { select: { mode: 'dropdown', options: types.map((v) => ({ value: v, label: text(v, language) })) } });
  const generator = (key: string, icon: string) => group(key, icon, [
    toggle('show'), choice('wood', 'pellet', 'gas', 'oil', 'heat_pump', 'heating_rod'), label('name'), value('temperature', 'mdi:thermometer'),
    value('flow', 'mdi:thermometer-high'), value('return', 'mdi:thermometer-low'), value('power', 'mdi:flash'), pump(), entity('active_entity'),
    entity('alert_entity', ['binary_sensor', 'input_boolean', 'switch']),
  ]);
  const circuit = (key: string, icon: string) => group(key, icon, [
    toggle('show'), choice('floor', 'radiator'), label('name'), value('flow', 'mdi:thermometer-high'), value('return', 'mdi:thermometer-low'),
    pump(), group('mixer', 'mdi:valve', [toggle('show'), value('position', 'mdi:percent')]),
  ]);
  return [
  label('title'),
  group('solar', 'mdi:solar-power-variant', [
    toggle('show'), label('name'), toggle('sun'), number('modules', 1, 4, 1, 'slider'),
    value('temperature', 'mdi:thermometer'), value('maximum', 'mdi:thermometer-high'), value('power', 'mdi:flash'),
    value('return', 'mdi:thermometer-low'), pump([value('speed', 'mdi:speedometer')]),
  ]),
  group('valve', 'mdi:valve', [
    toggle('show'), entity(), label('state_top'), label('state_bottom'), label('label_top'), label('label_bottom'),
  ]),
  group('tank', 'mdi:propane-tank', [
    label('name'), toggle('scale'), number('sensors', 1, 4, 1, 'slider'),
    ...[1, 2, 3, 4].map((i) => value(`sensor_${i}`, 'mdi:thermometer')),
  ]),
  generator('generator_1', 'mdi:fireplace'),
  generator('generator_2', 'mdi:water-boiler'),
  circuit('circuit_1', 'mdi:heating-coil'),
  circuit('circuit_2', 'mdi:radiator'),
  group('hot_water', 'mdi:water-thermometer', [
    toggle('show'), choice('cylinder', 'fresh'), label('name'), value('temperature', 'mdi:thermometer'), pump(),
  ]),
  group('pressure', 'mdi:gauge', [
    toggle('show'), value('value', 'mdi:gauge'), number('low_warning', 0, 100, 0.1), number('low_alarm', 0, 100, 0.1), number('high_alarm', 0, 100, 0.1),
  ]),
  group('display', 'mdi:palette', [
    number('font_scale', 0.5, 2, 0.1, 'slider'), toggle('animation'), toggle('background'), toggle('return_by_temperature'), field('return_color', { text: { type: 'color' } }),
  ]),
];
};
const SECTIONS = schemaFor().map((f) => f.name as string);

class HeatingSchematicCardEditor extends LitElement {
  static properties = { hass: { attribute: false }, _config: { state: true } };
  hass?: Hass;
  private _config?: CardConfig;
  private _built?: { language?: string; schema: Field[] };

  setConfig(config: CardConfig) {
    this._config = config;
  }

  private get _language() {
    return this.hass?.locale?.language ?? this.hass?.language;
  }

  /** Stable per language, so that the form does not rebuild on every state change. */
  private _schema() {
    if (this._built?.language !== this._language || !this._built) this._built = { language: this._language, schema: schemaFor(this._language) };
    return this._built.schema;
  }

  private _label = (f: Field) => {
    const key = f.context?.kind === 'value' ? 'e_value_show' : `e_${f.name}`;
    return hasText(key) ? text(key, this._language) : f.name;
  };

  private _save(changes: Record<string, any>, colors: ColorStop[] | undefined) {
    // card-wide keys such as grid_options or visibility are not ours and must survive
    const known = new Set([...SECTIONS, 'colors']);
    const foreign = Object.fromEntries(Object.entries(this._config ?? {}).filter(([k]) => !known.has(k)));
    const config = { ...foreign, ...changes, ...(colors ? { colors } : {}) } as CardConfig;
    this._config = config;
    this.dispatchEvent(new CustomEvent('config-changed', { bubbles: true, composed: true, detail: { config } }));
  }

  private _formChanged(e: CustomEvent) {
    e.stopPropagation();
    const pick = (o: any) => Object.fromEntries(SECTIONS.filter((n) => o[n] !== undefined).map((n) => [n, o[n]]));
    this._save(changes(pick(e.detail.value), this._config ?? {}, this._language), this._config?.colors);
  }

  private _setColors(colors: ColorStop[] | undefined) {
    const { colors: _old, ...rest } = this._config!;
    const names = new Set(SECTIONS);
    this._save(Object.fromEntries(Object.entries(rest).filter(([k]) => names.has(k))), colors);
  }

  private _colorRows() {
    const t = (key: TextKey) => text(key, this._language);
    const stops = cleanScale(this._config?.colors);
    const change = (i: number, part: Partial<ColorStop>) =>
      this._setColors(stops.map((s, n) => (n === i ? { ...s, ...part } : s)).sort((a, b) => a.temperature - b.temperature));
    const last = stops[stops.length - 1];
    return html`<details><summary>${t('e_colors')}</summary>
      ${stops.map((s, i) => html`<div class="row">
        <input type="number" step="1" .value=${String(s.temperature)} aria-label="°C"
          @change=${(e: Event) => { const n = (e.target as HTMLInputElement).valueAsNumber; if (Number.isFinite(n)) change(i, { temperature: n }); }}/> °C
        <input type="color" .value=${s.color} aria-label=${t('e_colors')} @change=${(e: Event) => change(i, { color: (e.target as HTMLInputElement).value })}/>
        <button ?disabled=${stops.length < 2} @click=${() => this._setColors(stops.filter((_, n) => n !== i))}>${t('e_remove')}</button></div>`)}
      <div class="row"><button @click=${() => this._setColors([...stops, { temperature: last.temperature + 5, color: last.color }])}>${t('e_add')}</button>
        <button ?disabled=${!this._config?.colors} @click=${() => this._setColors(undefined)}>${t('e_reset')}</button></div></details>`;
  }

  render() {
    if (!this.hass || !this._config) return nothing;
    return html`<p>${text('e_hint', this._language)}</p>
      <ha-form .hass=${this.hass} .data=${resolve(this._config, this._language)} .schema=${this._schema()} .computeLabel=${this._label}
        @value-changed=${this._formChanged}></ha-form>${this._colorRows()}`;
  }

  static styles = css`
    p { color: var(--secondary-text-color); margin: 0 0 12px; }
    details { border: 1px solid var(--divider-color); border-radius: 6px; margin-top: 24px; padding: 12px 16px; }
    summary { cursor: pointer; font-weight: 500; }
    .row { display: flex; align-items: center; gap: 8px; margin-top: 8px; }
    input[type='number'] { width: 72px; padding: 6px; color: inherit; background: var(--card-background-color); border: 1px solid var(--divider-color); border-radius: 4px; }
    input[type='color'] { width: 48px; height: 32px; padding: 0; border: 0; background: none; }
    button { padding: 6px 10px; color: var(--primary-color); background: none; border: 1px solid var(--divider-color); border-radius: 4px; cursor: pointer; }
    button[disabled] { opacity: 0.4; cursor: default; }
  `;
}

if (!customElements.get('heating-schematic-card-editor')) customElements.define('heating-schematic-card-editor', HeatingSchematicCardEditor);
