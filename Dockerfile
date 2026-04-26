# ── Stage 1: builder ──────────────────────────────────────────────────────────
FROM --platform=linux/amd64 node:20-alpine AS builder
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY tsconfig.json tsup.config.ts ./
COPY src/ ./src/
RUN npm run build

# Remove dev dependencies for the final image
RUN npm ci --omit=dev

# ── Stage 2: runner ───────────────────────────────────────────────────────────
FROM --platform=linux/amd64 node:20-alpine AS runner

RUN addgroup -g 1001 appgroup && adduser -u 1001 -G appgroup -S appuser

WORKDIR /app

COPY --from=builder --chown=appuser:appgroup /app/dist ./dist
COPY --from=builder --chown=appuser:appgroup /app/node_modules ./node_modules
COPY --from=builder --chown=appuser:appgroup /app/package.json ./

# OpenShift runs containers with a random UID in the root group.
# chmod g=u ensures the GID assigned at runtime can read all files.
RUN chmod -R g=u /app

USER 1001

EXPOSE 8080

CMD ["node", "dist/index.js"]
