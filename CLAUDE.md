# Heating Schematic Card – Hinweise für Claude Code

Dashboard-Karte für Home Assistant: zeichnet eine Heizungsanlage als SVG-Schaubild mit Live-Werten. Sie zeigt nur an und
schaltet nichts. Funktionsumfang und alle Einstellungen: `README.md` (Englisch) und `README.de.md`.

## Befehle

    npm ci
    npm run check          # Typen (tsc)
    npm test               # node --test
    npm run build          # → dist/heating-schematic-card.js (nicht eingecheckt)
    test/preview.sh        # alles zusammen plus Bilder .preview/p1.png und p2.png (nur Docker nötig)
    test/images.sh         # README-Bilder nach docs/images, vorher preview.sh

Node 22 wie in der CI. Ist Node nur in einem Container vorhanden, dort ausführen.

## Aufbau (`src/`)

- `card.ts` Kartenelement, `editor.ts` Einstellungsfenster (`ha-form` plus eigene Farbzeilen)
- `config.ts` Standardwerte, Prüfung, Kürzen auf Abweichungen; `types.ts`, `i18n.ts` (de/en), `color.ts` (Farbskala)
- `model.ts` liest Zustände (Werte, Pumpe läuft, Ventil, Druck), ohne DOM
- `pen.ts` Zeichenhelfer (Rohre, Texte, Pumpe, Ventil), `scene.ts` Solar, Puffer und Zusammenbau,
  `generators.ts` Wärmeerzeuger, `consumers.ts` Heizkreise, Warmwasser und Verteiler

## Regeln

- **Das Repo ist öffentlich.** Nur erfundene Entitäten und Werte, keine Namen, Adressen oder Screenshots echter Anlagen.
- **Bestehende Konfigurationen müssen weiter funktionieren.** Schlüssel nicht umbenennen, neue Bauteile standardmäßig aus.
- Jede Beschriftung bleibt änderbar; eine geleerte (`""`) wird ausgeblendet. Neue Texte immer in beiden Sprachen in `i18n.ts`,
  Editor-Felder mit Präfix `e_`.
- Jeder Text bekommt einen festen Platz (`room`) und schrumpft bei Überlänge. Nach Änderungen an der Zeichnung die Bilder
  ansehen: 640 und 340 px, hell und dunkel, abgeschaltete Bauteile.
- Das Kartenelement braucht `display: block`, sonst misst es seine Breite als 0.
- Nichts aus dem Internet nachladen.

## Veröffentlichung

Branch und Pull Request, nicht direkt auf `main`. Neue Version: `package.json`, `package-lock.json` und ein Abschnitt
`## x.y.z` oben in `CHANGELOG.md` (Englisch), nach dem Merge Tag `vX.Y.Z`. Der Tag baut die Karte und veröffentlicht die Release
mit angehängter Datei; Nutzer bekommen sie dann als Update. Nur nach Freigabe taggen.
