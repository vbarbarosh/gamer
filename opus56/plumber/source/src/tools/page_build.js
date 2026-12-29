import { build } from 'esbuild';
import { mkdir, readFile, writeFile } from 'node:fs/promises';

const OUT = 'build/index.html';

// Builds the game into one HTML file with everything in it: its script, its
// styles, its fonts with their licence and its icon.
const {version} = JSON.parse(await readFile('package.json', 'utf8'));
const icon = await readFile('img/icon.svg', 'utf8');
const page = await readFile('src/index.html', 'utf8');
const font_licence = await readFile('node_modules/@fontsource/barlow/LICENSE', 'utf8');
const bundle = await build({
    entryPoints: ['src/main.js'],
    bundle: true,
    write: false,
    minify: true,
    format: 'iife',
    target: 'es2022',
    outdir: 'build',
    define: {__VERSION__: JSON.stringify(version)},
    loader: {'.svg': 'text', '.woff2': 'dataurl'},
    legalComments: 'inline',
});
const script = bundle.outputFiles.find(v => v.path.endsWith('.js')).text;
const style = bundle.outputFiles.find(v => v.path.endsWith('.css')).text;
const html = page
    .replace('<!-- FONT LICENCE -->', () => `<!--\nThe typeface of this page is Barlow.\n\n${font_licence.trim()}\n-->`)
    .replace('../img/icon.svg', () => `data:image/svg+xml,${encodeURIComponent(icon)}`)
    .replace('<link rel="stylesheet" href="main.css">', () => `<style>${style}</style>`)
    .replace('<script src="main.js"></script>', () => `<script>${script}</script>`);
await mkdir('build', {recursive: true});
await writeFile(OUT, html);
console.log(`${OUT} ${Math.round(Buffer.byteLength(html)/1024)} KB`);
