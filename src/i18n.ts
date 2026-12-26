const en = {
  // default texts shown in the drawing
  collector: 'Collector', max: 'max today', solar_pump: 'Solar pump', top: 'charging top', bottom: 'charging bottom',
  tank: 'Buffer tank', wood: 'Wood boiler', pellet: 'Pellet boiler', gas: 'Gas boiler', oil: 'Oil boiler',
  heat_pump: 'Heat pump', heating_rod: 'Heating rod', radiator: 'Radiators', hot_water: 'Hot water', cylinder: 'Hot water cylinder', fresh: 'Fresh water station',
  to_tank: 'to tank', floor: 'Floor heating', flow: 'Flow', return: 'Return',
  pressure: 'Pressure',
  // editor
  e_title: 'Card title', e_solar: 'Solar thermal', e_valve: 'Diverter valve', e_tank: 'Buffer tank', e_generator_1: 'Heat generator 1', e_generator_2: 'Heat generator 2',
  e_circuit_1: 'Heating circuit 1', e_circuit_2: 'Heating circuit 2', e_hot_water: 'Hot water', e_type: 'Type', e_mixer: 'Mixing valve',
  e_position: 'Valve position', e_active_entity: 'Running entity (otherwise the pump decides)', e_background: 'Show card background', e_pressure: 'System pressure', e_display: 'Appearance', e_colors: 'Temperature colours',
  e_show: 'Present', e_value_show: 'Show', e_name: 'Label', e_label: 'Label', e_entity: 'Entity', e_decimals: 'Decimals',
  e_tap_action: 'Tap action', e_sun: 'Show sun', e_modules: 'Number of modules', e_temperature: 'Temperature', e_maximum: 'Daily maximum',
  e_power: 'Power', e_return: 'Return', e_flow: 'Flow', e_pump: 'Pump', e_speed: 'Pump speed',
  e_delta: 'Without entity: running if flow is warmer than return by', e_state_top: 'State meaning “charge top”',
  e_state_bottom: 'State meaning “charge bottom”', e_label_top: 'Label for “top”', e_label_bottom: 'Label for “bottom”',
  e_scale: 'Show scale marks', e_sensors: 'Number of sensors', e_sensor_1: 'Sensor 1 (top)', e_sensor_2: 'Sensor 2', e_sensor_3: 'Sensor 3',
  e_sensor_4: 'Sensor 4', e_alert_entity: 'Fault entity (turns red)', e_value: 'Pressure', e_low_warning: 'Yellow below',
  e_low_alarm: 'Red below', e_high_alarm: 'Red from', e_font_scale: 'Font size', e_animation: 'Animate water, flame and fan',
  e_return_by_temperature: 'Colour return pipes by temperature', e_return_color: 'Fixed return pipe colour',
  e_add: 'Add colour', e_remove: 'Remove', e_reset: 'Restore default colours', e_hint: 'Clear a label to hide it.',
};

const de: Record<keyof typeof en, string> = {
  collector: 'Kollektor', max: 'max heute', solar_pump: 'Solarpumpe', top: 'oben laden', bottom: 'unten laden',
  tank: 'Pufferspeicher', wood: 'Holzofen', pellet: 'Pelletkessel', gas: 'Gastherme', oil: 'Ölkessel',
  heat_pump: 'Wärmepumpe', heating_rod: 'Heizstab', radiator: 'Heizkörper', hot_water: 'Warmwasser', cylinder: 'Warmwasserspeicher', fresh: 'Frischwasserstation',
  to_tank: 'zum Puffer', floor: 'Fußbodenheizung', flow: 'Vorlauf', return: 'Rücklauf',
  pressure: 'Druck',
  e_title: 'Titel der Karte', e_solar: 'Solarthermie', e_valve: 'Umschaltventil', e_tank: 'Pufferspeicher', e_generator_1: 'Wärmeerzeuger 1', e_generator_2: 'Wärmeerzeuger 2',
  e_circuit_1: 'Heizkreis 1', e_circuit_2: 'Heizkreis 2', e_hot_water: 'Warmwasser', e_type: 'Art', e_mixer: 'Mischer',
  e_position: 'Mischerstellung', e_active_entity: 'Entität für „in Betrieb“ (sonst zählt die Pumpe)', e_background: 'Kartenhintergrund anzeigen', e_pressure: 'Anlagendruck', e_display: 'Darstellung', e_colors: 'Temperaturfarben',
  e_show: 'Vorhanden', e_value_show: 'Anzeigen', e_name: 'Beschriftung', e_label: 'Beschriftung', e_entity: 'Entität', e_decimals: 'Nachkommastellen',
  e_tap_action: 'Aktion beim Antippen', e_sun: 'Sonne anzeigen', e_modules: 'Anzahl Module', e_temperature: 'Temperatur', e_maximum: 'Tagesmaximum',
  e_power: 'Leistung', e_return: 'Rücklauf', e_flow: 'Vorlauf', e_pump: 'Pumpe', e_speed: 'Drehzahl',
  e_delta: 'Ohne Entität: läuft, wenn der Vorlauf wärmer ist als der Rücklauf um', e_state_top: 'Zustand für „oben laden“',
  e_state_bottom: 'Zustand für „unten laden“', e_label_top: 'Beschriftung für „oben“', e_label_bottom: 'Beschriftung für „unten“',
  e_scale: 'Skala anzeigen', e_sensors: 'Anzahl Fühler', e_sensor_1: 'Fühler 1 (oben)', e_sensor_2: 'Fühler 2', e_sensor_3: 'Fühler 3',
  e_sensor_4: 'Fühler 4', e_alert_entity: 'Störungs-Entität (färbt rot)', e_value: 'Druck', e_low_warning: 'Gelb unter',
  e_low_alarm: 'Rot unter', e_high_alarm: 'Rot ab', e_font_scale: 'Schriftgröße', e_animation: 'Wasser, Flamme und Lüfter animieren',
  e_return_by_temperature: 'Rücklaufrohre nach Temperatur färben', e_return_color: 'Feste Farbe der Rücklaufrohre',
  e_add: 'Farbe hinzufügen', e_remove: 'Entfernen', e_reset: 'Standardfarben wiederherstellen',
  e_hint: 'Eine geleerte Beschriftung wird ausgeblendet.',
};

export type TextKey = keyof typeof en;

export function text(key: TextKey, language = 'en'): string {
  return (language.toLowerCase().startsWith('de') ? de : en)[key];
}
export const hasText = (key: string): key is TextKey => key in en;
