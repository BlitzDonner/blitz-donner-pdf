# DECKPLAN blitz-donner-pdf

WordPress-Plugin «Blitz & Donner PDF» (Block «BD PDF Flipbook»). Ausführliche Doku: `README.md`.

## Bereiche
- `blitz-donner-pdf.php`: Bootstrap, Konstanten (`BDPDF_VERSION`, `BDPDF_TARGET_WIDTH`), Editor-Konfiguration
- `includes/rest-pages.php`: REST `bdpdf/v1/pages/<id>`, nimmt die im Editor gerenderten Seiten-JPEGs an und prüft sie
- `blocks/flipbook/editor.js`: Editor, rendert das PDF mit PDF.js im Browser und lädt jede Seite hoch
- `blocks/flipbook/view.mjs`, `render.php`: Frontend
- `tests/`: kleine Node-Tests (`node tests/<name>.mjs`), nicht im Release-ZIP
- `tools/release.sh`: Release nach Skill `bd-wp-plugin`

## Lesen je Aufgabe
- Upload- oder Renderfehler: `editor.js` (renderAndUpload) und `includes/rest-pages.php`
- Release: Skill `bd-wp-plugin`, `tools/release.sh`

## Entscheide von Max
- 16.12.2026 (#CBA): Liefert der Browser keine echten JPEG-Daten, meldet der Editor das verständlich, statt still zu scheitern. Das Rendern soll in Firefox funktionieren, ohne Ausnahmen pro Nutzer.

## Stand (16.12.2026)
- Live auf rell.ch: 0.11.1. #CBA ist offen: In Max' und Felix' Firefox scheitert der Upload (400 bdpdf_bad_image). In Chrome und im headless Firefox klappt er. Die Ursache im echten Firefox ist noch nicht belegt.

## Läufe
- `node tests/jpeg-pruefung-test.mjs` (unter 1 s)
