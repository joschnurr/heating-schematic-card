import { build } from 'esbuild';
import { readFileSync } from 'node:fs';

const { version } = JSON.parse(readFileSync('package.json', 'utf8'));
await build({
  entryPoints: ['src/card.ts'],
  outfile: 'dist/heating-schematic-card.js',
  bundle: true,
  minify: true,
  format: 'esm',
  target: 'es2022',
  legalComments: 'eof',
  define: { __VERSION__: JSON.stringify(version) },
  tsconfigRaw: { compilerOptions: { useDefineForClassFields: false } },
});
console.log('dist/heating-schematic-card.js', version);
