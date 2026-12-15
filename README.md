# Beauty Booking

A web platform for discovering independent beauty specialists and booking appointments. The customer app and specialist app share a REST API.

## Stack

- **Customer app:** Nuxt 4, Vue 3, TypeScript, Nuxt UI, Tailwind CSS
- **Specialist app:** Nuxt 4, Vue 3, TypeScript, Nuxt UI, Tailwind CSS
- **API:** NestJS with the native Node HTTP adapter, REST/OpenAPI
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

From a fresh checkout, run these commands from the repository root to install dependencies, start PostgreSQL, and generate Prisma Client.

```bash
pnpm install --frozen-lockfile
cp infra/.env.example infra/.env
cp apps/api/.env.example apps/api/.env
docker compose -f infra/compose.yaml up -d --wait postgres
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

## Commands

All commands run from the repository root.

| Command | Description                                                          |
| --- |----------------------------------------------------------------------|
| `pnpm dev:api` | Start the Nest API at [localhost:3002](http://localhost:3002).       |
| `pnpm dev:customer` | Start the customer app at [localhost:3000](http://localhost:3000).   |
| `pnpm dev:specialist` | Start the specialist app at [localhost:3001](http://localhost:3001). |
| `pnpm --filter api test` | Run the API unit tests once, as in CI. |
| `pnpm --filter api test:watch` | Rerun API unit tests as files change. |
| `pnpm build:customer` | Build the customer app for production.                               |
| `pnpm build:specialist` | Build the specialist app for production.                             |
| `pnpm openapi:export` | Generate `apps/api/openapi.json` from the Nest API.                  |
| `pnpm list --recursive --depth -1` | List workspace packages.                                             |

## API unit tests

Vitest discovers `*.spec.ts` files under `apps/api/src`. Generate Prisma Client first with `pnpm --filter api db:generate` because controllers imports `PrismaService`.

