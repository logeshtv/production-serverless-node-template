
# Lexity Backend — Production Structure Rules (Read This Before Coding)

This repo is a production-oriented **TypeScript + Fastify** API designed for **AWS Lambda**.

Core goals:
- **Strict layering** (Router → Controller → Service → DAL)
- **API versioning** (`/api/v1/...`, `/api/v2/...` in future)
- **Standard response format** for every endpoint
- **Centralized error handling**
- **OpenAPI generated on every build**
- **Unit + Integration + E2E testing** required for each API
- **No per-request reconnect**: reuse HTTP/DB clients for performance + cost

If you are Copilot (or any AI assistant) generating code for this repo, you MUST follow these rules.

---

## 1) High-level architecture

### Request flow (end-to-end)

Incoming request:
1) **AWS Lambda** calls `src/handler.ts`.
2) Lambda handler **reuses a singleton** (warm container) and proxies to Fastify via `@fastify/aws-lambda`.
3) Fastify app is created in `src/app/buildApp.ts` with global plugins and versioned routes.
4) Routes are versioned in `src/app/registerRoutes.ts`:
	 - v1 is mounted at `/api/v1`.
5) Inside `src/v1/index.ts`, modules are registered (health, workouts, etc.).
6) Each module follows:
	 - `routes.ts` (router)
	 - `controllers/*` (HTTP mapping)
	 - `services/*` (business logic)
	 - `dal/*` (data access)

### Layer responsibilities (must not mix)

**Router (`routes.ts`)**
- Defines HTTP method + path.
- Defines OpenAPI schema via `schema: { ... }`.
- Calls controller handler.
- Contains NO business logic.

**Controller (`controllers/`)**
- Reads request params/body/headers.
- Calls service.
- Returns using `reply.ok(...)` for success.
- Throws `HttpError` for controlled errors.
- Contains NO DB queries.

**Service (`services/`)**
- Business logic, orchestration, validation.
- Calls DAL.
- No Fastify/HTTP details unless truly required.

**DAL (`dal/`)**
- Data access only.
- Uses `app.deps.d1` and/or `app.deps.vectorize`.
- No business decisions.

---

## 2) Folder structure (what goes where)

Top-level:
- `src/` application code
- `tests/` tests (unit/integration/e2e)
- `.github/workflows/ci.yml` CI pipeline (runs on `main`)
- `openapi.json` OpenAPI spec output (generated)
- `dist/` compiled/bundled output (generated)
- `.lambda/` packaged zip output (generated)
- `.env.example` example environment variables

Inside `src/`:
- `src/handler.ts` → Lambda entrypoint
- `src/local.ts` → Local dev runner
- `src/app/` → Fastify bootstrap and plugins
- `src/v1/` → API v1 modules
- `src/lib/clients/` → Cloudflare D1 / Vectorize clients + shared keep-alive HTTP agent
- `src/config/env.ts` → env validation (zod)
- `src/shared/` → shared errors/types
- `src/utils/` → general utilities (e.g., singleton)

Example module layout (`src/v1/workouts/`):
- `routes.ts`
- `controllers/workoutsController.ts`
- `services/workoutsService.ts`
- `dal/workoutsRepository.ts`

---

## 3) App bootstrap and global plugins

### `src/app/buildApp.ts`

`buildApp({ deps })`:
- Creates Fastify instance.
- Decorates dependency container: `app.deps = { d1, vectorize }`.
- Registers global plugins:
	- `requestContextPlugin` (request id)
	- `swaggerPlugin` (OpenAPI + /openapi.json, /docs in non-prod)
	- `standardResponsePlugin` (adds `reply.ok`)
	- `errorHandlerPlugin` (standard error shape)
- Registers routes via `registerRoutes(app)`.

### Why plugins use `fastify-plugin`

Fastify has **encapsulation**: decorators/hooks in a plugin scope do not automatically apply to later-registered plugins.

We wrap global plugins with `fastify-plugin` so:
- `req.requestId` exists for all routes
- `reply.ok()` exists for all routes
- error handler applies globally
- OpenAPI decorators are available at build-time

---

## 4) API versioning (mandatory)

External versioning (public API):
- v1: `/api/v1/...`
- v2: `/api/v2/...`

Internal versioning (project layout):
- v1 lives in `src/v1/...`
- v2 will live in `src/v2/...`

### Adding a new API version (example: v2)
1) Create `src/v2/` mirroring v1 structure.
2) Add `registerV2Routes` like `src/v1/index.ts`.
3) Register it in `src/app/registerRoutes.ts`:
	 - `await app.register(registerV2Routes, { prefix: '/api/v2' });`
4) Ensure OpenAPI generation includes both versions.

---

## 5) Standard response format (mandatory)

### Success responses

All successful endpoints must respond via:
- `return reply.ok(data)`

Success envelope shape:
```json
{
	"success": true,
	"requestId": "...",
	"data": {}
}
```

Optional meta:
- `reply.ok(data, { ...meta })`

Implemented in:
- `src/app/plugins/standardResponse.ts`

### Why we do it this way
- Predictable client integration.
- Easier debugging (requestId always present).
- Easier automated tests.
- Consistent OpenAPI modeling.

### Rule
Controllers MUST use `reply.ok()` for success.

---

## 6) Error handling (mandatory)

All errors are handled by a global error handler:
- `src/app/plugins/errorHandler.ts`

Error envelope shape:
```json
{
	"success": false,
	"requestId": "...",
	"error": {
		"code": "...",
		"message": "...",
		"details": {}
	}
}
```

### Controlled errors
Use `HttpError` from:
- `src/shared/errors/httpError.ts`

Example:
```ts
import { HttpError } from '../../shared/errors/httpError.js';

throw new HttpError({
	statusCode: 404,
	code: 'WORKOUT_NOT_FOUND',
	message: 'Workout not found'
});
```

Rules:
- Don’t manually format error responses in controllers.
- Throw `HttpError` for expected client errors (400/401/403/404).
- Let unexpected errors bubble up (500 with safe message).

---

## 7) Request ID (mandatory)

`src/app/plugins/requestContext.ts`:
- Reads `x-request-id` if provided, else generates UUID.
- Sets `req.requestId`.
- Returns `x-request-id` response header.

Rule:
- Never generate your own request ids elsewhere.
- Always rely on `req.requestId` for logging/tracing.

---

## 8) OpenAPI / Swagger (generated every build)

### Runtime
- `GET /openapi.json` returns OpenAPI spec.
- `GET /docs` serves Swagger UI in non-production.

Plugin:
- `src/app/plugins/swagger.ts`

### Build-time generation (mandatory)

Build pipeline:
- `npm run build` runs `tsup` then `npm run openapi:generate`.
- `openapi:generate` runs the compiled generator: `node dist/scripts/generate-openapi.js`.
- Output is written to: `openapi.json` (repo root).

Generator source:
- `src/scripts/generate-openapi.ts`

Rules:
- Every new route MUST have an OpenAPI `schema`.
- Keep response schemas aligned with the standard envelope.
- After adding routes, run `npm run build` and ensure `openapi.json` includes them.

---

## 9) Config and environment variables

Env is validated by Zod:
- `src/config/env.ts` exports `getEnv()`.

Rules:
- Always read env through `getEnv()`.
- Don’t access `process.env.*` directly in business code.
- Add new env keys in `.env.example` and `env.ts`.

---

## 10) D1 + Vectorize + connection reuse (cost/performance)

You said: “I don’t want to connect every time when API hit” and “reuse connection”.

In Lambda, **global/warm reuse** is the correct cost/performance pattern:
- Initialize clients once per warm container.
- Use keep-alive for outbound HTTP.
- Do not create a new client per request.

### How this repo does it

**Singleton helper**
- `src/utils/singleton.ts` stores instances in `globalThis`.

**HTTP keep-alive**
- `src/lib/clients/httpClient.ts` creates an `undici.Agent` and sets it as global dispatcher.
- This enables `fetch()` keep-alive pooling.

**D1 client**
- `src/lib/clients/d1Client.ts` wraps Cloudflare D1 HTTP endpoint.
- Requires env:
	- `CLOUDFLARE_ACCOUNT_ID`
	- `D1_DATABASE_ID`
	- `CLOUDFLARE_API_TOKEN`
	- (optional) `D1_BASE_URL` override

**Vectorize client**
- `src/lib/clients/vectorizeClient.ts` wraps Cloudflare Vectorize HTTP endpoint.
- Requires env:
	- `CLOUDFLARE_ACCOUNT_ID`
	- `VECTORIZE_INDEX`
	- `CLOUDFLARE_API_TOKEN`
	- (optional) `VECTORIZE_BASE_URL` override

**Where the clients are created for production**
- `src/handler.ts` creates clients once and reuses the proxy.

Rules:
- DAL should use `app.deps.d1` and `app.deps.vectorize`.
- Never instantiate new clients inside controllers/services/DAL.
- Tune timeouts via `.env.example` keys if needed.

---

## 11) Testing strategy (mandatory for every API)

This repo enforces a testing pyramid:

### Unit tests — `tests/unit/**`
Purpose:
- Test service logic and pure functions.
- No Fastify app, no HTTP, no real network.

### Integration tests — `tests/integration/**`
Purpose:
- Test HTTP routes, plugins, response envelope, and routing.

How:
- Use Fastify inject: `app.inject(...)`
- Build app with fake deps via `tests/helpers/testApp.ts`

### E2E tests — `tests/e2e/**`
Purpose:
- Validate Lambda handler wiring: API Gateway event → handler → response.
- Closest to production without deploying.

Rules:
- Every new endpoint MUST have:
	- 1 unit test (service)
	- 1 integration test (route)
	- 1 e2e test (lambda handler)
- All tests must assert the standard response envelope.

---

## 12) GitHub Actions CI (main branch)

Workflow file:
- `.github/workflows/ci.yml`

CI runs on push/PR to `main`:
- `npm ci`
- `npm run lint`
- `npm run typecheck`
- `npm run test:unit`
- `npm run test:integration`
- `npm run test:e2e`
- `npm run build` (generates OpenAPI)
- Uploads artifacts:
	- `openapi.json`
	- `.lambda/lexity-backend.zip`

Rule:
- If you add an endpoint without tests, CI should fail (your PR must include tests).

---

## 13) Mandatory “new API” checklist (copy/paste)

When adding a new feature module (example `users`):

### A) Create module files
Create:
- `src/v1/users/routes.ts`
- `src/v1/users/controllers/usersController.ts`
- `src/v1/users/services/usersService.ts`
- `src/v1/users/dal/usersRepository.ts`

Register in `src/v1/index.ts`:
- `await app.register(registerUsersRoutes);`

### B) Router rules (`routes.ts`)
- Define route method/path.
- Add OpenAPI `schema`.
- Use controller handler.

### C) Controller rules
- Must return success via `reply.ok(result)`.
- Must not query DB directly.

### D) Service rules
- Business logic only.
- Calls DAL.

### E) DAL rules
- Uses `app.deps.d1` and/or `app.deps.vectorize`.
- No business decisions.

### F) Tests (all required)
1) Unit test:
- `tests/unit/usersService.test.ts`

2) Integration test:
- `tests/integration/v1-users.test.ts`
- Use `buildTestApp()` + `app.inject(...)`

3) E2E test:
- `tests/e2e/lambda-users.test.ts`
- Create API Gateway event for `/api/v1/users`

### G) Build verification
Run:
```zsh
npm run build
```
Confirm:
- `openapi.json` contains your new path.

---

## 14) Deployment packaging (Lambda)

- `npm run package:lambda` builds and creates `.lambda/lexity-backend.zip`.

Rule:
- Deploy the generated zip to Lambda.
- Handler entry should point to `dist/handler.handler` (depending on deployment tooling).

