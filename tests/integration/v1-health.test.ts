import { describe, expect, it } from 'vitest';
import { buildTestApp } from '../helpers/testApp.js';

describe('GET /api/v1/health', () => {
  it('returns ok', async () => {
    const app = await buildTestApp();

    const res = await app.inject({ method: 'GET', url: '/api/v1/health' });
    expect(res.statusCode).toBe(200);

    const body = res.json();
    expect(body.success).toBe(true);
    expect(body.data.ok).toBe(true);

    await app.close();
  });
});
