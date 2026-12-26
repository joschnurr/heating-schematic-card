import { css, html, LitElement, nothing } from 'lit';
import { resolve, validate, type FullConfig } from './config.ts';
import './editor.ts';
import { scene } from './scene.ts';
import type { CardConfig, Hass, ValueConfig } from './types.ts';

declare const __VERSION__: string;

class HeatingSchematicCard extends LitElement {
  static properties = { hass: { attribute: false }, _config: { state: true }, _width: { state: true } };
  hass?: Hass;
  private _config?: CardConfig;
  private _width = 0;
  private _observer?: ResizeObserver;
  private _full?: { config: CardConfig; language?: string; full: FullConfig };

  static getConfigElement() {
    return document.createElement('heating-schematic-card-editor');
  }

  static getStubConfig() {
    return {};
  }

  setConfig(config: CardConfig) {
    validate(config);
    this._config = config;
  }

  getCardSize() {
    return 8;
  }

  getGridOptions() {
    return { columns: 12, min_columns: 6, rows: 'auto' };
  }

  connectedCallback() {
    super.connectedCallback();
    this._observer = new ResizeObserver(([entry]) => {
      const width = Math.round(entry.contentRect.width);
      if (width && width !== this._width) this._width = width;
    });
    this._observer.observe(this);
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this._observer?.disconnect();
  }

  private _tap = (value: ValueConfig) => {
    const detail = { config: { entity: value.entity, tap_action: value.tap_action ?? { action: 'more-info' } }, action: 'tap' };
    this.dispatchEvent(new CustomEvent('hass-action', { bubbles: true, composed: true, detail }));
  };

  render() {
    if (!this._config) return nothing;
    const language = this.hass?.locale?.language ?? this.hass?.language;
    if (this._full?.config !== this._config || this._full.language !== language) {
      this._full = { config: this._config, language, full: resolve(this._config, language) };
    }
    const { full } = this._full;
    return html`<ha-card class=${full.display.background === false ? 'plain' : ''} .header=${full.title || undefined}>
      <div class="drawing">${scene(this.hass, full, this._width, this._tap)}</div></ha-card>`;
  }

  static styles = css`
    :host { display: block; }
    ha-card { overflow: hidden; }
    .plain { background: none; border: none; box-shadow: none; backdrop-filter: none; }
    .drawing { padding: 8px 0; }
    svg { display: block; width: 100%; height: auto; }
    text { font-family: var(--ha-font-family-body, Roboto, Arial, sans-serif); }
    .line { fill: none; stroke-linecap: round; stroke-linejoin: round; }
    .caption, .minor { fill: var(--secondary-text-color, #727272); }
    .value { fill: var(--primary-text-color, #212121); font-weight: 600; }
    .onColor { fill: #fff; font-weight: 600; paint-order: stroke; stroke: #000; stroke-opacity: 0.55; stroke-width: 4px; stroke-linejoin: round; }
    .tap { cursor: pointer; outline: none; }
    .tap:focus-visible rect { stroke: var(--primary-color, #03a9f4); stroke-width: 3; }
    .water { stroke-dasharray: 2 26; animation: water 1.4s linear infinite; }
    @keyframes water { from { stroke-dashoffset: 28; } to { stroke-dashoffset: 0; } }
    .flame { transform-origin: 0 35px; animation: flame 1.1s ease-in-out infinite alternate; }
    @keyframes flame { 0% { transform: scale(1, 1); } 35% { transform: scale(0.95, 1.05) skewX(2deg); } 70% { transform: scale(1.03, 0.95) skewX(-2deg); } 100% { transform: scale(0.97, 1.03); } }
    .fan { transform-origin: 0 0; animation: fan 1.6s linear infinite; }
    @keyframes fan { to { transform: rotate(360deg); } }
    @media (prefers-reduced-motion: reduce) { .water, .flame, .fan { animation: none; } }
  `;
}

if (!customElements.get('heating-schematic-card')) customElements.define('heating-schematic-card', HeatingSchematicCard);
const w = window as any;
w.customCards = w.customCards || [];
w.customCards.push({
  type: 'heating-schematic-card',
  name: 'Heating Schematic Card',
  description: 'Solar thermal, buffer tank, heat generator and heating circuit in one live drawing.',
  preview: true,
  documentationURL: 'https://github.com/joschnurr/heating-schematic-card',
});
console.info(`%c HEATING-SCHEMATIC-CARD %c ${__VERSION__} `, 'background:#e8261c;color:#fff', '');
