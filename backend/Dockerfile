# syntax=docker/dockerfile:1

# -------- Base builder: install deps and build workspaces --------
FROM node:20-alpine AS builder
WORKDIR /app

# Copy workspace manifests first for better caching
COPY package.json package-lock.json ./
COPY backend/package.json ./backend/package.json
COPY shared/package.json ./shared/package.json

# Install dependencies for all workspaces
RUN npm ci

# Copy sources for shared and build it first (backend depends on it)
COPY shared ./shared
RUN npm run build -w shared

# Copy backend sources and build
COPY backend ./backend
RUN npm run build -w backend

# -------- Runtime image --------
FROM node:20-alpine AS runner
ENV NODE_ENV=production
WORKDIR /app

# Copy node_modules with workspace symlinks preserved
COPY --from=builder /app/node_modules ./node_modules

# Copy workspace manifests (keep workspace symlinks valid)
COPY package.json package-lock.json ./
COPY backend/package.json ./backend/package.json
COPY shared/package.json ./shared/package.json

# Copy built artifacts and needed runtime files
COPY --from=builder /app/backend ./backend
COPY --from=builder /app/shared ./shared

# Entrypoint to run migrations then start the server
COPY backend/docker-entrypoint.sh /usr/local/bin/docker-entrypoint.sh
RUN chmod +x /usr/local/bin/docker-entrypoint.sh

EXPOSE 4000
ENTRYPOINT ["/usr/local/bin/docker-entrypoint.sh"]
CMD ["node", "backend/dist/server.js"]
