import { writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { buildApp } from '../app/buildApp.js';
import { createD1Client } from '../lib/clients/d1Client.js';
import { createVectorizeClient } from '../lib/clients/vectorizeClient.js';

async function main() {
  process.env.NODE_ENV = process.env.NODE_ENV || 'production';

  const app = await buildApp({
    deps: {
      d1: createD1Client(),
      vectorize: createVectorizeClient()
    }
  });

  await app.ready();
  const spec = app.swagger();

  const outPath = join(process.cwd(), 'openapi.json');
  await writeFile(outPath, JSON.stringify(spec, null, 2), 'utf8');

  await app.close();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
