# syntax=docker/dockerfile:1

FROM node:20-bookworm-slim AS deps
WORKDIR /app

# Copy workspace manifests
COPY package.json package-lock.json ./
COPY assessment-webapp-v1/package.json ./assessment-webapp-v1/package.json
COPY shared/package.json ./shared/package.json

RUN npm ci

# Build shared first (frontend depends on it)
COPY shared ./shared
RUN npm run build -w shared

# Build frontend
FROM node:20-bookworm-slim AS builder
WORKDIR /app

COPY --from=deps /app/node_modules ./node_modules
COPY package.json package-lock.json ./
COPY assessment-webapp-v1 ./assessment-webapp-v1
COPY shared ./shared

# Ensure workspace deps are present and correct (next, typescript, lightningcss, oxide)
RUN npm ci -w assessment-webapp-v1
# Build shared again in this stage so dist exists for imports
RUN npm run build -w shared
# Remove per-workspace lockfile to avoid conflicts
RUN rm -f assessment-webapp-v1/package-lock.json
# Install the appropriate native packages for this architecture
RUN set -eux; arch=$(dpkg --print-architecture); \
  if [ "$arch" = "arm64" ]; then \
    npm i -w assessment-webapp-v1 lightningcss-linux-arm64-gnu@latest @tailwindcss/oxide-linux-arm64-gnu@latest -D --no-save; \
  else \
    npm i -w assessment-webapp-v1 lightningcss-linux-x64-gnu@latest @tailwindcss/oxide-linux-x64-gnu@latest -D --no-save; \
  fi

RUN npm exec -w assessment-webapp-v1 -- next build

FROM node:20-bookworm-slim AS runner
ENV NODE_ENV=production
WORKDIR /app/assessment-webapp-v1

COPY --from=builder /app/node_modules /app/node_modules
COPY --from=builder /app/package.json /app/package.json
COPY --from=builder /app/assessment-webapp-v1 /app/assessment-webapp-v1
COPY --from=builder /app/shared /app/shared

EXPOSE 3000
CMD ["npm", "run", "start"]
