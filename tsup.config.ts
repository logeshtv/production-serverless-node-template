import { defineConfig } from 'tsup';

export default defineConfig({
  entry: {
    handler: 'src/handler.ts',
    'scripts/generate-openapi': 'src/scripts/generate-openapi.ts'
  },
  format: ['esm'],
  target: 'node20',
  bundle: true,
  sourcemap: true,
  minify: true,
  clean: true,
  dts: false,
  splitting: false,
  treeshake: true
});
