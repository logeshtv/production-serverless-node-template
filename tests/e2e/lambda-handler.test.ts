import { describe, expect, it } from 'vitest';
import type { APIGatewayProxyEventV2 } from 'aws-lambda';
import { handler } from '../../src/handler.js';

describe('lambda handler', () => {
  it('handles GET /api/v1/health', async () => {
    const event: APIGatewayProxyEventV2 = {
      version: '2.0',
      routeKey: 'GET /api/v1/health',
      rawPath: '/api/v1/health',
      rawQueryString: '',
      headers: {
        host: 'localhost'
      },
      requestContext: {
        accountId: '123',
        apiId: 'api',
        domainName: 'localhost',
        domainPrefix: 'localhost',
        http: {
          method: 'GET',
          path: '/api/v1/health',
          protocol: 'HTTP/1.1',
          sourceIp: '127.0.0.1',
          userAgent: 'vitest'
        },
        requestId: 'req',
        routeKey: 'GET /api/v1/health',
        stage: '$default',
        time: 'now',
        timeEpoch: Date.now()
      },
      isBase64Encoded: false
    };

    const lambdaHandler = handler as unknown as (
      e: APIGatewayProxyEventV2,
      c: unknown
    ) => Promise<{ statusCode: number; body: string }>;

    const result = await lambdaHandler(event, {});
    expect(result.statusCode).toBe(200);

    const body = JSON.parse(result.body);
    expect(body.success).toBe(true);
    expect(body.data.ok).toBe(true);
  });
});
