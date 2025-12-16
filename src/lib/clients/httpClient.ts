import { Agent, setGlobalDispatcher } from 'undici';
import { getEnv } from '../../config/env.js';
import { getSingleton } from '../../utils/singleton.js';

export function getHttpAgent(): Agent {
  return getSingleton('httpAgent', () => {
    const env = getEnv();
    const agent = new Agent({
      connectTimeout: env.HTTP_TIMEOUT_MS,
      headersTimeout: env.HTTP_TIMEOUT_MS,
      bodyTimeout: env.HTTP_TIMEOUT_MS,
      keepAliveTimeout: env.HTTP_KEEP_ALIVE_TIMEOUT_MS,
      keepAliveMaxTimeout: env.HTTP_KEEP_ALIVE_MAX_TIMEOUT_MS
    });

    // Global dispatcher enables keep-alive across all fetch() calls.
    setGlobalDispatcher(agent);
    return agent;
  });
}
