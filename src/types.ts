export interface HassEntity {
  entity_id: string;
  state: string;
  attributes: Record<string, any>;
}

export interface Hass {
  states: Record<string, HassEntity>;
  language?: string;
  locale?: { language: string };
  formatEntityState?: (entity: HassEntity, state?: string) => string;
}

/** One displayed reading. An empty label hides the text in front of the value. */
export interface ValueConfig {
  entity?: string;
  label?: string;
  show?: boolean;
  decimals?: number;
  tap_action?: Record<string, any>;
}

export interface PumpConfig {
  show?: boolean;
  /** switch, binary_sensor or a number (running while > 0) */
  entity?: string;
  label?: string;
  /** Without an entity: running while flow is this much warmer than return. */
  delta?: number;
  speed?: ValueConfig;
}

export interface SolarConfig {
  show?: boolean;
  name?: string;
  sun?: boolean;
  modules?: number;
  temperature?: ValueConfig;
  maximum?: ValueConfig;
  power?: ValueConfig;
  return?: ValueConfig;
  pump?: PumpConfig;
}

export interface ValveConfig {
  show?: boolean;
  entity?: string;
  state_top?: string;
  state_bottom?: string;
  label_top?: string;
  label_bottom?: string;
}

export interface TankConfig {
  name?: string;
  scale?: boolean;
  sensors?: number;
  sensor_1?: ValueConfig;
  sensor_2?: ValueConfig;
  sensor_3?: ValueConfig;
  sensor_4?: ValueConfig;
}

export type GeneratorType = 'wood' | 'pellet' | 'gas' | 'oil' | 'heat_pump' | 'heating_rod';

export interface GeneratorConfig {
  show?: boolean;
  type?: GeneratorType;
  name?: string;
  temperature?: ValueConfig;
  flow?: ValueConfig;
  return?: ValueConfig;
  pump?: PumpConfig;
  power?: ValueConfig;
  /** Lights the symbol; without it the generator counts as running while its pump runs. */
  active_entity?: string;
  /** Frame and pump turn red while this entity is on. */
  alert_entity?: string;
}

export interface MixerConfig {
  show?: boolean;
  position?: ValueConfig;
}

export interface CircuitConfig {
  show?: boolean;
  type?: 'floor' | 'radiator';
  name?: string;
  flow?: ValueConfig;
  return?: ValueConfig;
  pump?: PumpConfig;
  mixer?: MixerConfig;
}

export interface HotWaterConfig {
  show?: boolean;
  type?: 'cylinder' | 'fresh';
  name?: string;
  temperature?: ValueConfig;
  pump?: PumpConfig;
}

export interface PressureConfig {
  show?: boolean;
  value?: ValueConfig;
  low_warning?: number;
  low_alarm?: number;
  high_alarm?: number;
}

export interface ColorStop {
  temperature: number;
  color: string;
}

export interface DisplayConfig {
  font_scale?: number;
  animation?: boolean;
  background?: boolean;
  return_by_temperature?: boolean;
  return_color?: string;
}

export interface CardConfig {
  type: string;
  title?: string;
  solar?: SolarConfig;
  valve?: ValveConfig;
  tank?: TankConfig;
  generator_1?: GeneratorConfig;
  generator_2?: GeneratorConfig;
  circuit_1?: CircuitConfig;
  circuit_2?: CircuitConfig;
  hot_water?: HotWaterConfig;
  pressure?: PressureConfig;
  display?: DisplayConfig;
  /** Temperatures in °C, also on °F systems. */
  colors?: ColorStop[];
}
