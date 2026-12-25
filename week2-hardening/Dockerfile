# Stage 1: Build
FROM node:22.16.0-bookworm-slim AS builder

WORKDIR /app

COPY package.json server.js ./

# Stage 2: Production runtime
FROM node:22.16.0-bookworm-slim AS runtime

ENV NODE_ENV=production
ENV PORT=3000

WORKDIR /app

# Create a dedicated non-root user
RUN groupadd --system appgroup && \
    useradd --system --gid appgroup --no-create-home appuser

# Copy application files only
COPY --from=builder --chown=appuser:appgroup /app/package.json ./
COPY --from=builder --chown=appuser:appgroup /app/server.js ./

# Run as non-root user
USER appuser

EXPOSE 3000

# Container health check
HEALTHCHECK --interval=30s --timeout=5s \
    --start-period=5s --retries=3 \
    CMD node -e "fetch('http://127.0.0.1:3000/health').then(r => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))"

CMD ["node", "server.js"]
