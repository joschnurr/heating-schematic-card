<img src="docs/images/logo.png" alt="" width="110" align="right">

# Heating Schematic Card

**Deine Heizungsanlage als lebendiges Schaubild in Home Assistant.** Vorhandene Bauteile einschalten, Sensoren auswählen, fertig.
Rohre, Puffer und Wärmeerzeuger nehmen die Farbe ihrer Temperatur an, und bei laufender Pumpe fließt das Wasser.

*[English](README.md)*

![Solarthermie, Pufferspeicher, Holzofen und Fußbodenheizung](docs/images/overview.png)

## Was die Karte zeigt

| Bauteil | Möglichkeiten |
|---|---|
| Solarthermie | 1 bis 4 Module, Kollektortemperatur, Tagesmaximum, Leistung, Rücklauf, Pumpe und Drehzahl |
| Umschaltventil | Puffer oben oder unten laden |
| Pufferspeicher | 1 bis 4 Fühler, immer vorhanden |
| Wärmeerzeuger | bis zu zwei: Holz, Pellet, Gas, Öl, Wärmepumpe, Heizstab |
| Heizkreise | bis zu zwei: Fußbodenheizung oder Heizkörper, auf Wunsch mit Pumpe und Mischer |
| Warmwasser | Speicher oder Frischwasserstation |
| Anlagendruck | grün, gelb oder rot mit eigenen Grenzen |

Abgeschaltete Bauteile verschwinden samt ihren Rohren. Die Karte zeigt nur an, sie schaltet nichts.

![Alle Bauteile: zwei Wärmeerzeuger, zwei Heizkreise und Warmwasser](docs/images/full.png)

![Helles und dunkles Design in Handybreite](docs/images/phone.png)

## Installation

[![Dieses Repository im Marketplace deiner Home-Assistant-Instanz öffnen.](https://my.home-assistant.io/badges/marketplace_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=joschnurr&repository=heating-schematic-card&category=plugin)

Benötigt Home Assistant 2026.11 oder neuer. Auf den Knopf klicken oder unter **Einstellungen > Marketplace** die Adresse dieses
Repositorys als Link hinzufügen. Dafür muss im Marketplace ein GitHub-Konto verbunden sein.

Von Hand: `heating-schematic-card.js` aus der [neuesten Version](https://github.com/joschnurr/heating-schematic-card/releases/latest)
nach `config/www/` laden und `/local/heating-schematic-card.js` unter **Einstellungen > Dashboards > Ressourcen** als JavaScript-Modul eintragen.

## Einrichten

Dashboard bearbeiten, Karte hinzufügen und nach **Heating Schematic Card** suchen. Alles lässt sich im Editor einstellen:

1. Jedes Bauteil mit **Vorhanden** ein- oder ausschalten.
2. Sensoren auswählen. Ein Wert ohne Sensor wird einfach nicht gezeichnet.
3. Beschriftungen nach Wunsch ändern. **Eine geleerte Beschriftung wird ausgeblendet**; eine unveränderte folgt der Sprache von
   Home Assistant (Deutsch oder Englisch).

Antippen eines Werts öffnet dessen Details; je Wert ist auch eine andere Aktion wählbar.

## Gut zu wissen

- Zweiter Wärmeerzeuger, zweiter Heizkreis und Warmwasser sind anfangs aus, alle anderen Bauteile an.
- Die Flamme brennt (oder der Lüfter dreht), wenn die eingestellte Entität „in Betrieb“ meldet; ohne diese zählt die Pumpe.
- Bei einer Störung werden Rahmen und Pumpe des Wärmeerzeugers rot.
- Mit zwei Wärmeerzeugern wird die Zeichnung breiter und die Schrift am Handy kleiner.
- Animationen stehen still, wenn am Gerät „Bewegung reduzieren“ eingestellt ist oder sie im Editor abgeschaltet sind.
- Die Karte lädt nichts aus dem Internet.

Alle Schlüssel für YAML stehen in der [englischen Anleitung](README.md#yaml). Fehler und Ideen gern auch auf Deutsch
[melden](https://github.com/joschnurr/heating-schematic-card/issues).

Lizenz: [MIT](LICENSE)
