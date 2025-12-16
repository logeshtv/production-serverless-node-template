import type { D1Client, D1QueryResult } from '../../src/lib/clients/d1Client.js';
import type { VectorizeClient } from '../../src/lib/clients/vectorizeClient.js';

export function createFakeD1Client(): D1Client {
  return {
    async query<T>(): Promise<D1QueryResult<T>> {
      return { results: [], success: true };
    }
  };
}

export function createFakeVectorizeClient(): VectorizeClient {
  return {
    async query() {
      return { matches: [] };
    }
  };
}
