import { build } from 'esbuild';
await build({ entryPoints: { app: 'src/main.js' }, bundle: true, minify: true, target: ['chrome86'], format: 'iife', outdir: 'www', legalComments: 'none' });
await build({ entryPoints: { app: 'src/app.css' }, bundle: true, minify: true, target: ['chrome86'], outdir: 'www', loader: { '.woff2': 'file' }, assetNames: 'f/[name]' });
