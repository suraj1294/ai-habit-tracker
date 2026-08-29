# syntax=docker/dockerfile:1
ARG NODE_VERSION=22

FROM node:${NODE_VERSION}-alpine AS frontend-builder
WORKDIR /frontend
COPY frontend/ai-habit-tracker-vue/package.json frontend/ai-habit-tracker-vue/package-lock.json ./
RUN --mount=type=cache,target=/root/.npm \
    npm ci
COPY frontend/ai-habit-tracker-vue ./
ARG VITE_API_URL=/api
RUN VITE_API_URL=$VITE_API_URL npm run build

FROM node:${NODE_VERSION}-alpine AS backend-builder
WORKDIR /app
COPY backend/package.json backend/package-lock.json backend/.npmrc ./
RUN --mount=type=cache,target=/root/.npm \
    npm ci
COPY backend/tsconfig.json backend/tsconfig.build.json backend/nest-cli.json ./
COPY backend/src ./src
# Build the NestJS app, then strip devDependencies so the production image
# only ships the runtime dependencies it actually needs.
RUN npm run build && npm prune --omit=dev

# Use a current Debian slim base for the production stage to reduce known
# Alpine package vulnerabilities while keeping the runtime image small.
FROM node:${NODE_VERSION}-bookworm-slim AS production
WORKDIR /app
ENV NODE_ENV=production
RUN addgroup --system app && adduser --system --ingroup app app
COPY --from=backend-builder --chown=app:app /app/dist ./dist
COPY --from=backend-builder --chown=app:app /app/node_modules ./node_modules
COPY --from=backend-builder --chown=app:app /app/package.json ./
COPY --from=frontend-builder --chown=app:app /frontend/dist ./public
USER app
EXPOSE 8000
HEALTHCHECK --interval=30s --timeout=5s --start-period=30s --retries=3 \
  CMD node -e "const n=require('net');const s=n.createConnection({port:process.env.PORT||8000});s.on('connect',()=>{s.end();process.exit(0)});s.on('error',()=>process.exit(1))"
CMD ["node", "dist/main.js"]
