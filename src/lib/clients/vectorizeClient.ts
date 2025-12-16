import { getEnv } from '../../config/env.js';
import { getHttpAgent } from './httpClient.js';

export type VectorizeClient = {
  query(params: {
    vector: number[];
    topK?: number;
    filter?: Record<string, unknown>;
  }): Promise<unknown>;
};

export function createVectorizeClient(): VectorizeClient {
  const env = getEnv();
  getHttpAgent();

  const baseUrl =
    env.VECTORIZE_BASE_URL ||
    (env.CLOUDFLARE_ACCOUNT_ID && env.VECTORIZE_INDEX
      ? `https://api.cloudflare.com/client/v4/accounts/${env.CLOUDFLARE_ACCOUNT_ID}/vectorize/indexes/${env.VECTORIZE_INDEX}/query`
      : undefined);

  if (!baseUrl) {
    return {
      async query() {
        throw new Error(
          'Vectorize client is not configured (missing VECTORIZE_BASE_URL or account/index envs)'
        );
      }
    };
  }

  return {
    async query({ vector, topK = 5, filter }) {
      const token = env.CLOUDFLARE_API_TOKEN;
      if (!token) {
        throw new Error('Missing CLOUDFLARE_API_TOKEN for Vectorize');
      }

      const res = await fetch(baseUrl, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'content-type': 'application/json'
        },
        body: JSON.stringify({ vector, topK, filter })
      });

      if (!res.ok) {
        const text = await res.text();
        throw new Error(`Vectorize request failed (${res.status}): ${text}`);
      }

      return res.json();
    }
  };
}
