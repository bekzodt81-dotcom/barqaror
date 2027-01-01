import { build } from 'esbuild';
await build({ entryPoints: { app: 'src/main.js' }, bundle: true, minify: true, target: ['chrome86'], format: 'iife', outdir: 'www', legalComments: 'none', loader: { '.woff2': 'file' }, assetNames: 'f/[name]' });
