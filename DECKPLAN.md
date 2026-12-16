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
- 16.12.2026 (#CBA): Liefert der Browser keine echten JPEG-Daten, meldet der Editor das verständlich, statt still zu scheitern. Ohne Ausnahmen pro Nutzer oder Browser.

## Wege der Seitenbilder (Render-Pfade)
- **Editor, Mediathek-PDF:** `editor.js` renderAndUpload rendert im Browser und lädt jede Buchseite über POST `bdpdf/v1/pages/<id>` hoch. Der Server prüft auf echtes JPEG (sonst `bdpdf_bad_image`) und auf höchstens 4096 px und 6 MB je Bild (sonst `bdpdf_image_too_large`). Seit 0.11.2 begrenzt der Editor den Massstab, sodass kein Teil 4096 px überschreitet. Steht «Doppelseiten» bei einem PDF ohne Querseite, stellt er auf «Einzelseiten» um.
- **Frontend, Mediathek-PDF:** zeigt die vorgerenderten Bilder. Das gespeicherte Layout (`_bdpdf_pages.layout`) gilt, nicht das Blockattribut.
- **Frontend, externes PDF (`pdfUrl` ohne `pdfId`):** `view.mjs` rendert im Browser, ohne Upload und ohne 4096-px-Grenze. Mit `pageLayout: spread` teilt es jede Seite, die nicht unter 75 % der breitesten liegt. Ein reines Hochformat-PDF mit spread wird also falsch halbiert angezeigt, es gibt aber keinen Fehler. Nur Befund, nicht umgebaut (#CBA).

## Stand (16.12.2026)
- Live auf rell.ch: 0.11.2 (16.12.2026, editor.js?ver=0.11.2 belegt). #CBA: Mit «Doppelseiten» bei PDF 3305 (nur Hochformat 612x859 pt) wurden die Hälften 2000x5613 px gross, und der Server lehnte sie ab (400). Das hängt nicht vom Browser ab. Beleg: Probe in Firefox, der Body war 2'879'779 Zeichen lang, passend zu 2000x5611.
- Versionsstellen bei jedem Release: Header und `BDPDF_VERSION` in `blitz-donner-pdf.php`, `Stable tag` in `readme.txt`, `"version"` in `blocks/flipbook/block.json` und `'version'` in `blocks/flipbook/editor.asset.php`. Die letzten beiden standen bis 0.11.2 auf 0.8.4, deshalb lud der Browser alte Skripte aus dem Cache. Andere Blöcke gibt es im Repo nicht (geprüft 16.12.2026).

## Läufe
- `node tests/jpeg-pruefung-test.mjs`, `node tests/doppelseiten-test.mjs` (je unter 1 s)
