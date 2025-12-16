import { mkdir, rm, cp, writeFile } from 'node:fs/promises';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const exec = promisify(execFile);

const outDir = new URL('../.lambda/', import.meta.url);
const zipPath = new URL('../.lambda/lexity-backend.zip', import.meta.url);

await rm(outDir, { recursive: true, force: true });
await mkdir(outDir, { recursive: true });

// Copy compiled output
await cp(new URL('../dist/', import.meta.url), new URL('../.lambda/dist/', import.meta.url), {
  recursive: true
});

// Minimal package.json for Lambda runtime
const pkg = {
  name: 'lexity-backend',
  version: '0.1.0',
  type: 'module',
  main: 'dist/handler.js'
};
await writeFile(new URL('../.lambda/package.json', import.meta.url), JSON.stringify(pkg, null, 2));

// Zip (requires system `zip`)
await exec('zip', ['-r', zipPath.pathname, 'dist', 'package.json'], {
  cwd: outDir.pathname
});

console.log(`Created ${zipPath.pathname}`);
