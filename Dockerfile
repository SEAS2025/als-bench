# ALS research desk for aimainframe (Cisco HX240c) or a Linux workstation.
# Next.js standalone. Binds 0.0.0.0:4317. No secrets.
FROM node:22-bookworm-slim AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

FROM node:22-bookworm-slim AS builder
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build

FROM node:22-bookworm-slim AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV HOSTNAME=0.0.0.0
ENV PORT=4317
ENV ALS_NODE_NAME=aimainframe
ENV STUDY_SNAPSHOT_PATH=/var/lib/als-bench/study-snapshot.json

RUN groupadd --system --gid 1001 nodejs \
  && useradd --system --uid 1001 --gid nodejs nextjs \
  && mkdir -p /var/lib/als-bench \
  && chown nextjs:nodejs /var/lib/als-bench

COPY --from=builder --chown=nextjs:nodejs /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static
COPY --from=builder --chown=nextjs:nodejs /app/scripts ./scripts
COPY --from=builder --chown=nextjs:nodejs /app/data ./data
COPY --from=builder --chown=nextjs:nodejs /app/deploy/entrypoint.sh ./entrypoint.sh
RUN chmod +x /app/entrypoint.sh /app/scripts/snapshot-als-study.mjs

USER nextjs
EXPOSE 4317
ENTRYPOINT ["/app/entrypoint.sh"]
