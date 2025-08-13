# Test Assessment Monorepo

This monorepo contains:
- `backend`: Express + TypeScript + PostgreSQL (Sequelize)
- `assessment-webapp-v1`: Next.js app (uses `@app/shared` types)
- `shared`: TypeScript shared schemas/types used by backend and web

A complete Docker setup is included for local development and review.

## Prerequisites
- Docker Desktop (or Docker Engine + Compose)

## Quick start (Docker)

Build and start all services:
```bash
docker compose build
docker compose up -d
```

Open:
- Web: http://localhost:3000
- API: http://localhost:4000
- Postgres: localhost:5432 (inside Docker network: `db:5432`)

Stop:
```bash
docker compose down
```

Tear down and remove Postgres data volume:
```bash
docker compose down -v
```

## What gets started
- `db` (Postgres 16):
  - `POSTGRES_DB=assessment`
  - `POSTGRES_USER=postgres`
  - `POSTGRES_PASSWORD=postgres`
- `backend` (Express API):
  - Listens on `4000`
  - Connects to Postgres via `DATABASE_URL=postgres://postgres:postgres@db:5432/assessment`
  - Runs Sequelize migrations on every start
  - If `SEED_DB=true`, runs seeds once on start
- `web` (Next.js app):
  - Serves on `3000`
  - Fetches API via `API_URL=http://backend:4000`

## Seeding data
By default, `SEED_DB=true` is set for the `backend` service in `docker-compose.yml`. This inserts a demo assessment (`code: demo`) and questions.

If you want to disable further seeding after the first boot, set `SEED_DB=false`:
```yaml
backend:
  environment:
    - SEED_DB=false
```
Then rebuild/restart backend:
```bash
docker compose up -d --build backend
```

## Useful commands
- View logs:
```bash
docker logs -f assessment-backend
# or
docker logs -f assessment-web
```

- Rebuild a single service:
```bash
docker compose build backend
```

- Restart only backend:
```bash
docker compose up -d --build backend
```

- Run migrations or seeds manually inside the backend container:
```bash
docker exec -it assessment-backend sh -lc "npm exec -w backend sequelize-cli db:migrate"
docker exec -it assessment-backend sh -lc "npm exec -w backend sequelize-cli db:seed:all"
```

## Ports in use
- 3000: Next.js app (web)
- 4000: Express API (backend)
- 5432: Postgres

If port 4000 is busy on your host, free it:
```bash
lsof -nP -iTCP:4000 -sTCP:LISTEN
kill -9 <PID>
```
Then start compose again:
```bash
docker compose up -d
```

## Notes on the Dockerfiles
- Web build uses Debian base images to satisfy native binaries for Tailwind/Lightning CSS on arm64.
- The `shared` workspace is built before backend/web to provide generated `dist/` outputs.
- Backend entrypoint runs migrations automatically and seeds when enabled.

## Local development without Docker (optional)
If you prefer running locally:
```bash
npm ci
npm run build -w shared
npm run dev -w backend
# In another terminal
npm run build -w shared
npm run dev -w assessment-webapp-v1
```
You’ll need a local Postgres and `DATABASE_URL` set for backend.
