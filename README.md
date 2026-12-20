# Beauty Booking

A web platform for discovering independent beauty specialists and booking appointments. The customer app and specialist app share a REST API.

## Stack

- **Customer app:** Nuxt 4, Vue 3, TypeScript, Nuxt UI, Tailwind CSS
- **Specialist app:** Nuxt 4, Vue 3, TypeScript, Nuxt UI, Tailwind CSS
- **API:** NestJS with the native Node HTTP adapter, REST/OpenAPI
- **Authentication:** Better Auth with phone one-time passwords, PostgreSQL sessions and HTTP-only cookies
- **Database:** PostgreSQL with Prisma
- **Repository:** pnpm workspaces. Both Nuxt apps use `nuxt-open-fetch` with the Nest OpenAPI document.
- **Development and quality:** Docker Compose, ESLint, Oxlint, Prettier, Vitest, GitHub Actions

## Repository

```text
apps/
  customer/     # Public web interface
  specialist/   # Specialist web interface
  api/          # NestJS backend
infra/          # Docker Compose configuration
README.md
```

## Getting started

You need **Node.js 26.13.1**, **pnpm 12.29.0**, and **Docker with Compose**.

From a fresh checkout, install dependencies and create the local environment files from the repository root.

```bash
pnpm install --frozen-lockfile
cp infra/.env.example infra/.env
cp apps/api/.env.example apps/api/.env
```

Generate a secret with `openssl rand -base64 32` and paste it into the empty `BETTER_AUTH_SECRET` field in `apps/api/.env`. Keep this value private. Leave `BETTER_AUTH_URL=http://localhost:3002` and `NODE_ENV=development` for local use.

Start PostgreSQL and Mailpit, apply the committed migrations, and generate Prisma Client.

```bash
docker compose -f infra/compose.yaml up -d --wait
pnpm --filter api db:migrate:deploy
pnpm --filter api db:generate
```

Start each app in a separate terminal from the repository root.

```bash
pnpm dev:api       # http://localhost:3002
pnpm dev:customer  # http://localhost:3000
pnpm dev:specialist # http://localhost:3001
```

Check that the API can reach PostgreSQL.

```bash
curl -fsS http://localhost:3002/health
```

Expected response:

```json
{"status":"ok","database":"up"}
```

Both frontends default to `http://localhost:3002` for the API. To use a different URL, set `NUXT_PUBLIC_OPEN_FETCH_API_BASE_URL` in the frontend's environment or its local `.env` during development. The local API allows browser requests from `http://localhost:3000` and `http://localhost:3001`.

After changing the API contract, run `pnpm openapi:export` to update `apps/api/openapi.json` and restart any running Nuxt dev servers. Each frontend generates its TypeScript declarations from that file during Nuxt setup.

## Local phone sign-in

Until the Nuxt sign-in screens are available, use an HTTP client that retains cookies. Send JSON to `http://localhost:3002` with `Origin: http://localhost:3000` on POST requests. Use a fictional phone number for local development.

1. Send `POST /api/auth/phone-number/send-otp` with `{"phoneNumber":"+12025550101"}`. The development provider delivers the code to [local Mailpit](http://localhost:8025). No SMS is sent.
2. Within five minutes, send `POST /api/auth/phone-number/verify` with `{"phoneNumber":"+12025550101","code":"<code from Mailpit>"}`. The first successful verification creates the user. Keep the session cookie in the client and avoid logging codes or tokens.
3. Request `GET /users/me` with the cookie to read `id`, `phoneNumber` and `phoneNumberVerified`. The [Swagger UI](http://localhost:3002/docs) documents NestJS routes. Better Auth serves `/api/auth/*` separately.
4. Send `POST /api/auth/sign-out` with `{}` and the cookie. A subsequent `GET /users/me` should return HTTP 401.

The API normalizes numbers to E.164 with Russia as the default region. PostgreSQL enforces a 60-second cooldown and at most five accepted send attempts per number in a rolling hour. Failed deliveries count toward this quota. The API also limits send requests by IP in memory (five requests, 600-second window). Either limit can return HTTP 429. Restarting the API clears only the in-memory counters.

## Commands

All commands run from the repository root.

| Command | Description                                                          |
| --- |----------------------------------------------------------------------|
| `pnpm dev:api` | Start the Nest API at [localhost:3002](http://localhost:3002).       |
| `pnpm dev:customer` | Start the customer app at [localhost:3000](http://localhost:3000).   |
| `pnpm dev:specialist` | Start the specialist app at [localhost:3001](http://localhost:3001). |
| `pnpm --filter api test` | Run the API unit tests once, as in CI. |
| `pnpm --filter api db:migrate:deploy` | Apply committed migrations to the configured database. |
| `pnpm --filter api db:generate` | Regenerate Prisma Client after schema changes. |
| `pnpm --filter api test:watch` | Rerun API unit tests as files change. |
| `pnpm build:customer` | Build the customer app for production.                               |
| `pnpm build:specialist` | Build the specialist app for production.                             |
| `pnpm openapi:export` | Generate `apps/api/openapi.json` from the Nest API.                  |
| `pnpm list --recursive --depth -1` | List workspace packages.                                             |

## API unit tests

Vitest discovers `*.spec.ts` files under `apps/api/src`. Generate Prisma Client first with `pnpm --filter api db:generate`. The health controller tests mock Prisma and can run without PostgreSQL or Mailpit.

