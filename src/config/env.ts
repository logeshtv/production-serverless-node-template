import { z } from 'zod';

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(3000),
  LOG_LEVEL: z
    .enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace', 'silent'])
    .default('info'),

  CLOUDFLARE_ACCOUNT_ID: z.string().optional(),
  CLOUDFLARE_API_TOKEN: z.string().optional(),

  D1_BASE_URL: z.string().url().optional(),
  D1_DATABASE_ID: z.string().optional(),

  VECTORIZE_BASE_URL: z.string().url().optional(),
  VECTORIZE_INDEX: z.string().optional(),

  HTTP_TIMEOUT_MS: z.coerce.number().int().positive().default(8000),
  HTTP_KEEP_ALIVE_TIMEOUT_MS: z.coerce.number().int().positive().default(60000),
  HTTP_KEEP_ALIVE_MAX_TIMEOUT_MS: z.coerce
    .number()
    .int()
    .positive()
    .default(120000)
});

export type Env = z.infer<typeof envSchema>;

let cachedEnv: Env | undefined;

export function getEnv(): Env {
  if (cachedEnv) return cachedEnv;

  const parsed = envSchema.safeParse(process.env);
  if (!parsed.success) {
    throw new Error(
      `Invalid environment variables: ${parsed.error.issues
        .map((i) => `${i.path.join('.')}: ${i.message}`)
        .join(', ')}`
    );
  }

  cachedEnv = parsed.data;
  return cachedEnv;
}
