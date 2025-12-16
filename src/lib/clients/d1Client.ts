import { getEnv } from '../../config/env.js';
import { getHttpAgent } from './httpClient.js';

export type D1QueryResult<T = unknown> = {
  results: T[];
  success: boolean;
  errors?: unknown[];
  meta?: unknown;
};

export type D1Client = {
  query<T = unknown>(sql: string, params?: unknown[]): Promise<D1QueryResult<T>>;
};

export function createD1Client(): D1Client {
  const env = getEnv();
  getHttpAgent();

  const baseUrl =
    env.D1_BASE_URL ||
    (env.CLOUDFLARE_ACCOUNT_ID && env.D1_DATABASE_ID
      ? `https://api.cloudflare.com/client/v4/accounts/${env.CLOUDFLARE_ACCOUNT_ID}/d1/database/${env.D1_DATABASE_ID}/query`
      : undefined);

  if (!baseUrl) {
    // In tests/dev you can provide a mocked client; this one throws if misconfigured.
    return {
      async query() {
        throw new Error('D1 client is not configured (missing D1_BASE_URL or account/db envs)');
      }
    };
  }

  return {
    async query<T>(sql: string, params: unknown[] = []) {
      const token = env.CLOUDFLARE_API_TOKEN;
      if (!token) {
        throw new Error('Missing CLOUDFLARE_API_TOKEN for D1');
      }

      const res = await fetch(baseUrl, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'content-type': 'application/json'
        },
        body: JSON.stringify({ sql, params })
      });

      if (!res.ok) {
        const text = await res.text();
        throw new Error(`D1 request failed (${res.status}): ${text}`);
      }

      return (await res.json()) as D1QueryResult<T>;
    }
  };
}
