// Regressionstest #CBA: Der Editor muss nicht-JPEG-Daten aus toDataURL
// (Canvas-Schutz im Browser) vor dem Upload erkennen. Ohne die Prüfung
// fehlt istJpegDataUrl und der Test schlägt fehl.
// Aufruf: node tests/jpeg-pruefung-test.mjs
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';

const src = readFileSync( new URL( '../blocks/flipbook/editor.js', import.meta.url ), 'utf8' );
const m = src.match( /function istJpegDataUrl\( url \) \{[\s\S]*?\n\t\}/ );
assert.ok( m, 'istJpegDataUrl fehlt in editor.js' );
const istJpegDataUrl = new Function( m[ 0 ] + '; return istJpegDataUrl;' )();

assert.equal( istJpegDataUrl( 'data:image/jpeg;base64,/9j/4AAQSkZJRg' ), true );
assert.equal( istJpegDataUrl( 'data:,' ), false );                    // blockiert, leer
assert.equal( istJpegDataUrl( 'data:image/png;base64,iVBORw0KGgo' ), false ); // PNG statt JPEG
assert.equal( istJpegDataUrl( 'data:image/jpeg;base64,AAAA' ), false ); // keine JPEG-Magic-Bytes
assert.equal( istJpegDataUrl( undefined ), false );
assert.ok( /throw \{ code: 'bdpdf_blocked'/.test( src ), 'Upload wird bei blockierten Daten nicht abgebrochen' );
console.log( 'ok jpeg-pruefung' );
