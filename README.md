<img src="docs/images/logo.png" alt="" width="110" align="right">

# Heating Schematic Card

[![Validate](https://github.com/joschnurr/heating-schematic-card/actions/workflows/validate.yml/badge.svg)](https://github.com/joschnurr/heating-schematic-card/actions/workflows/validate.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

**Your heating system as one live drawing in Home Assistant.** Switch on the parts you have, pick your sensors, done. Pipes,
tank and heat generators take the colour of their temperature, and water flows while a pump is running.

*[Deutsche Anleitung](README.de.md)*

![Solar thermal, buffer tank, wood boiler and floor heating](docs/images/overview.png)

## What it can show

| Part | Options |
|---|---|
| Solar thermal | 1 to 4 modules, collector temperature, daily maximum, power, return, pump and pump speed |
| Diverter valve | charging the top or the bottom of the tank |
| Buffer tank | 1 to 4 sensors, always present |
| Heat generators | up to two: wood, pellet, gas, oil, heat pump, heating rod |
| Heating circuits | up to two: floor heating or radiators, with optional pump and mixing valve |
| Hot water | cylinder or fresh water station |
| System pressure | green, yellow or red with your own limits |

Parts you switch off disappear together with their pipes. The card only displays values, it never switches anything.

![All parts at once: two heat generators, two heating circuits and hot water](docs/images/full.png)

It adapts to phones and follows the light or dark theme:

![Light and dark theme at phone width](docs/images/phone.png)

<!-- ha-marketplace:exclude-start -->
## Installation

[![Open your Home Assistant instance and open this repository in the Marketplace.](https://my.home-assistant.io/badges/marketplace_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=joschnurr&repository=heating-schematic-card&category=plugin)

Requires Home Assistant 2026.11 or newer. Click the button, or open **Settings > Marketplace**, choose **Add from link** and paste
the address of this repository. Installing by link needs a GitHub account connected in the Marketplace.

Manual installation: download `heating-schematic-card.js` from the [latest release](https://github.com/joschnurr/heating-schematic-card/releases/latest)
to `config/www/` and add `/local/heating-schematic-card.js` as a JavaScript module under **Settings > Dashboards > Resources**.
<!-- ha-marketplace:exclude-end -->

## Setup

Edit a dashboard, add a card and search for **Heating Schematic Card**. Everything can be set in the visual editor:

1. Switch each part on or off with **Present**.
2. Pick your sensors. A reading without a sensor is simply not drawn.
3. Change any label. **A cleared label is hidden**; an untouched one follows the language of Home Assistant (English or German).

Tapping a reading opens its details; another action can be chosen for each one.

## YAML

Only what differs from the defaults has to be written down.

```yaml
type: custom:heating-schematic-card
solar:
  modules: 2
  temperature:
    entity: sensor.collector_temperature
  pump:
    entity: switch.solar_pump
valve:
  show: false
tank:
  sensors: 3
  sensor_1:
    entity: sensor.tank_top
  sensor_2:
    entity: sensor.tank_middle
  sensor_3:
    entity: sensor.tank_bottom
generator_1:
  type: pellet
  name: Basement boiler
  temperature:
    entity: sensor.boiler_temperature
  pump:
    entity: binary_sensor.boiler_pump
circuit_1:
  type: radiator
  flow:
    entity: sensor.heating_flow
    decimals: 0
  return:
    entity: sensor.heating_return
```

### Building blocks

**Reading** (`temperature`, `flow`, `power`, ...):

| Key | Default | Meaning |
|---|---|---|
| `entity` | | sensor to show |
| `label` | depends | text in front of the value, `""` hides it |
| `show` | `true` | `false` hides the reading, its colour still counts |
| `decimals` | as in Home Assistant | 0 to 3 |
| `tap_action` | details | any Home Assistant action |

**Pump** (`pump`):

| Key | Default | Meaning |
|---|---|---|
| `show` | depends | draw the pump |
| `entity` | | switch, binary sensor or a number (running above 0) |
| `delta` | | without an entity: running while flow is this much warmer than return |
| `label` | | text next to the pump |

### Parts

| Key | Settings |
|---|---|
| `title` | heading of the card |
| `solar` | `show`, `name`, `sun`, `modules` (1–4), readings `temperature`, `maximum`, `power`, `return`, `pump` (also with a reading `speed`) |
| `valve` | `show`, `entity`, `state_top`, `state_bottom` (states of the entity), `label_top`, `label_bottom` |
| `tank` | `name`, `scale`, `sensors` (1–4), readings `sensor_1` (top) to `sensor_4` |
| `generator_1`, `generator_2` | `show`, `type` (`wood`, `pellet`, `gas`, `oil`, `heat_pump`, `heating_rod`), `name`, readings `temperature`, `flow`, `return`, `power`, `pump`, `active_entity`, `alert_entity` |
| `circuit_1`, `circuit_2` | `show`, `type` (`floor`, `radiator`), `name`, readings `flow`, `return`, `pump`, `mixer` (`show`, reading `position`) |
| `hot_water` | `show`, `type` (`cylinder`, `fresh`), `name`, reading `temperature`, `pump` |
| `pressure` | `show`, reading `value`, `low_warning` (1), `low_alarm` (0.8), `high_alarm` (3) |
| `display` | `font_scale` (0.5–2), `animation`, `background`, `return_by_temperature`, `return_color` |
| `colors` | list of `temperature` (always °C) and `color` (`#rrggbb`), blended in between |

`active_entity` lights the flame or turns the fan; without it the pump of the generator decides. While `alert_entity` is on, the frame
and the pump of the generator turn red.

## Good to know

- `generator_2`, `circuit_2` and `hot_water` are off by default, all other parts are on.
- With two heat generators the drawing gets wider, so texts are smaller on a phone.
- Animations stop when the device is set to reduced motion, or with `display.animation: false`.
- The card loads nothing from the internet.

## Development

Needs Node 22: `npm ci`, `npm test`, `npm run build`. `test/preview.sh` renders many setups with invented values to `.preview/`
(needs Docker). Bug reports and ideas are welcome in the [issues](https://github.com/joschnurr/heating-schematic-card/issues), in English or German.

## License

[MIT](LICENSE)
