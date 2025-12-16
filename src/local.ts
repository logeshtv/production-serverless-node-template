import 'dotenv/config';
import { buildApp } from './app/buildApp.js';
import { createD1Client } from './lib/clients/d1Client.js';
import { createVectorizeClient } from './lib/clients/vectorizeClient.js';
import { getEnv } from './config/env.js';

async function main() {
  const env = getEnv();
  const app = await buildApp({
    deps: {
      d1: createD1Client(),
      vectorize: createVectorizeClient()
    }
  });

  await app.listen({ port: env.PORT, host: '0.0.0.0' });
  app.log.info(`listening on :${env.PORT}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
