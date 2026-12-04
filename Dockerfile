# syntax=docker.io/docker/dockerfile:1

# Node major must match package.json "engines" and local dev.
FROM node:24-alpine AS base
# Corepack reads "packageManager" from package.json, so CI and local use the same pnpm.
RUN corepack enable pnpm

FROM base AS deps
# libc6-compat: some prebuilt native binaries expect glibc symbols.
RUN apk add --no-cache libc6-compat
WORKDIR /app
COPY package.json pnpm-lock.yaml .npmrc* ./
RUN pnpm install --frozen-lockfile

FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
ENV NEXT_TELEMETRY_DISABLED=1

# Only public values belong here: NEXT_PUBLIC_* are inlined into the client bundle at build time.
# Secrets (service role key, Resend, admin auth) are read lazily at request time and must be
# runtime-only env vars, never build args (build args are visible in the image history).
ARG NEXT_PUBLIC_SUPABASE_URL
ARG NEXT_PUBLIC_SUPABASE_ANON_KEY
ENV NEXT_PUBLIC_SUPABASE_URL=$NEXT_PUBLIC_SUPABASE_URL
ENV NEXT_PUBLIC_SUPABASE_ANON_KEY=$NEXT_PUBLIC_SUPABASE_ANON_KEY

RUN pnpm run build

FROM base AS runner
WORKDIR /app
# curl: Coolify's container healthcheck (GET /api/health).
RUN apk add --no-cache curl
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=3000 \
    HOSTNAME=0.0.0.0 \
    NODE_OPTIONS="--tls-min-v1.2"

RUN addgroup --system --gid 1001 nodejs && adduser --system --uid 1001 nextjs

# Standalone output (next.config.ts) bundles server.js plus only the traced node_modules.
# public/ and .next/static are not traced, so copy them next to it.
COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs
EXPOSE 3000
CMD ["node", "server.js"]
