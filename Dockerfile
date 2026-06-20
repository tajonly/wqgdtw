# syntax=docker/dockerfile:1.7

# ---- Builder ----
FROM node:20-alpine AS builder
WORKDIR /app

ENV NEXT_TELEMETRY_DISABLED=1
# NOTE: do NOT set NODE_ENV=production here — npm ci would skip
# devDependencies (typescript, tailwind, types, etc.) needed for `next build`.

# Install deps first (better layer caching). Use the lockfile if present.
COPY package.json package-lock.json* ./
RUN npm ci --legacy-peer-deps --no-audit --no-fund --include=dev

# Then copy the rest of the source.
COPY . .

RUN npm run build

# ---- Runtime ----
FROM node:20-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
# Cloud Run sets PORT; default for local docker runs.
ENV PORT=8080
ENV HOSTNAME=0.0.0.0

# Run as a non-root user.
RUN addgroup --system --gid 1001 nodejs \
  && adduser  --system --uid 1001 nextjs

# Copy the minimal standalone build output.
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static
# (no /app/public directory in this project, skip)

USER nextjs

EXPOSE 8080

CMD ["node", "server.js"]
