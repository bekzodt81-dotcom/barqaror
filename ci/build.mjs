import { build } from 'esbuild';
import { readFile } from 'node:fs/promises';
// Эски .woff нусхалари керак эмас, фақат woff2 олинади
const woff2 = { name: 'woff2', setup: b => b.onLoad({ filter: /@fontsource.*\.css$/ }, async a => ({ loader: 'css', contents: (await readFile(a.path, 'utf8')).replace(/,\s*url\([^)]*\.woff\)\s*format\('woff'\)/g, '') })) };
await build({ entryPoints: { app: 'src/main.js' }, bundle: true, minify: true, target: ['chrome86'], format: 'iife', outdir: 'www', legalComments: 'none', loader: { '.woff2': 'file' }, assetNames: 'f/[name]', plugins: [woff2] });
