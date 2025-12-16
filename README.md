# Lexity Backend (AWS Lambda)

Production-ready TypeScript API structure with versioning (`/api/v1`), Fastify, OpenAPI generation, and unit/integration/e2e tests.

## Local dev

```zsh
npm i
cp .env.example .env
npm run dev
```

- API: `http://localhost:3000/api/v1/health`
- OpenAPI JSON: `http://localhost:3000/openapi.json`
- Swagger UI (non-production): `http://localhost:3000/docs`

## Tests

```zsh
npm run test:unit
npm run test:integration
npm run test:e2e
```

## Build + OpenAPI

```zsh
npm run build
```

This outputs:
- `dist/` (compiled)
- `openapi.json` (generated every build)

## Lambda package

```zsh
npm run package:lambda
```

Outputs: `.lambda/lexity-backend.zip`

## Structure

- `src/app` app bootstrap + plugins (middleware)
- `src/v1` API version 1 modules (routes/controllers/services/dal)
- `src/lib/clients` Cloudflare D1/Vectorize HTTP clients (keep-alive + reuse)
- `tests/unit|integration|e2e` testing pyramid

## Adding a new API (required tests)

- Create a module under `src/v1/<feature>/` with `routes.ts`, `controllers/`, `services/`, `dal/`.
- Add tests:
	- `tests/unit/**` for service/DAL logic (no Fastify).
	- `tests/integration/**` for HTTP via `app.inject()` (uses `tests/helpers/testApp.ts` fakes).
	- `tests/e2e/**` for the Lambda `handler` (API Gateway event → response).
