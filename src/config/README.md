# Config

- `env.ts`: validated environment variables via `zod`
- Cloudflare D1 and Vectorize clients read values from env.

Recommended production pattern:
- Provide all secrets via AWS Lambda environment variables (or Secrets Manager)
- Do not commit `.env`
