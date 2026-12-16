// Regressionstest #CBA: «Doppelseiten» bei einem PDF aus lauter Hochformat-
// Seiten (VARELLION Dezember, 612x859 pt) teilte jede Seite in 2000x5613-px-
// Hälften; der Server lehnte sie als bdpdf_bad_image ab (> 4096 px). Jetzt
// darf renderAndUpload nichts hochladen und meldet 'keine-doppelseiten'.
// Aufruf: node tests/doppelseiten-test.mjs
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';

const src = readFileSync( new URL( '../blocks/flipbook/editor.js', import.meta.url ), 'utf8' );
const m = src.match( /async function renderAndUpload\([\s\S]*?\n\t\}\n/ );
assert.ok( m, 'renderAndUpload nicht gefunden' );

function lauf( seiten, layout ) {
	const posts = [];
	const teile = [];
	const pdf = {
		numPages: seiten.length,
		getPage: async ( i ) => ( {
			getViewport: ( { scale } ) => ( { width: seiten[ i - 1 ][ 0 ] * scale, height: seiten[ i - 1 ][ 1 ] * scale } ),
			render: () => ( { promise: Promise.resolve() } ),
		} ),
	};
	const umgebung = {
		loadPdfjs: async () => ( { getDocument: () => ( { promise: Promise.resolve( pdf ) } ) } ),
		CFG: () => ( { targetWidth: 2000 } ),
		apiFetch: async ( o ) => { posts.push( o.data ); },
		istJpegDataUrl: () => true,
		BLOCKIERT_TEXT: '',
		document: { createElement: () => ( { width: 0, height: 0, getContext: () => ( { drawImage() {} } ), toDataURL() { teile.push( [ this.width, this.height ] ); return 'data:image/jpeg;base64,/9j/'; } } ) },
	};
	const fn = new Function( ...Object.keys( umgebung ), m[ 0 ] + '; return renderAndUpload;' )( ...Object.values( umgebung ) );
	return fn( 1, 'x.pdf', layout, () => {} ).then( ( r ) => ( { r, posts, teile } ) );
}

// Fehlerfall: nur Hochformat, Doppelseiten gewählt -> kein Upload.
const hoch = Array( 16 ).fill( [ 612.283, 858.898 ] );
let e = await lauf( hoch, 'spread' );
assert.equal( e.r, 'keine-doppelseiten' );
assert.equal( e.posts.length, 0 );

// Einzelseiten unverändert: 16 Uploads.
e = await lauf( hoch, 'single' );
assert.equal( e.posts.length, 16 );

// Echtes Doppelseiten-PDF (Umschlag hoch, Innenseiten quer) wird weiter geteilt.
e = await lauf( [ [ 600, 850 ], [ 1200, 850 ], [ 1200, 850 ], [ 600, 850 ] ], 'spread' );
assert.equal( e.r, undefined );
assert.equal( e.posts.length, 6 );
// Gemischtes PDF: Umschlag hoch, sehr lange Hochseite, Querseiten. Kein Teil über 4096 px.
e = await lauf( [ [ 600, 850 ], [ 1200, 850 ], [ 600, 2400 ], [ 1200, 850 ] ], 'spread' );
assert.ok( e.teile.length > 0 );
for ( const [ w, h ] of e.teile ) {
	assert.ok( w <= 4096 && h <= 4096, 'Teil zu gross: ' + w + 'x' + h );
}
// Lange Hochseite bei Einzelseiten ebenfalls begrenzt.
e = await lauf( [ [ 600, 2400 ] ], 'single' );
assert.ok( e.teile[ 0 ][ 1 ] <= 4096, 'Höhe ' + e.teile[ 0 ][ 1 ] );
console.log( 'ok doppelseiten' );
