# syntax=docker/dockerfile:1
ARG NODE_VERSION=22
ARG VITE_API_URL=/api

FROM node:${NODE_VERSION}-alpine AS react-builder
WORKDIR /build/react
COPY frontend/ai-habit-tracker/package.json frontend/ai-habit-tracker/package-lock.json ./
RUN --mount=type=cache,target=/root/.npm \
    npm ci
COPY frontend/ai-habit-tracker ./
ARG VITE_API_URL
RUN VITE_API_URL=${VITE_API_URL} npm run build

FROM node:${NODE_VERSION}-alpine AS vue-builder
WORKDIR /build/vue
COPY frontend/ai-habit-tracker-vue/package.json frontend/ai-habit-tracker-vue/package-lock.json ./
RUN --mount=type=cache,target=/root/.npm \
    npm ci
COPY frontend/ai-habit-tracker-vue ./
ARG VITE_API_URL
RUN VITE_API_URL=${VITE_API_URL} npm run build-only

FROM node:${NODE_VERSION}-alpine AS backend-builder
WORKDIR /build/backend
COPY backend/package.json backend/package-lock.json backend/.npmrc ./
RUN --mount=type=cache,target=/root/.npm \
    npm ci
COPY backend/tsconfig.json backend/tsconfig.build.json backend/nest-cli.json ./
COPY backend/src ./src
RUN npm run build && npm prune --omit=dev

FROM node:${NODE_VERSION}-bookworm-slim AS production
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=8000
ENV FRONTEND_APP=vue

RUN addgroup --system app && adduser --system --ingroup app app

COPY --from=backend-builder --chown=app:app /build/backend/dist ./dist
COPY --from=backend-builder --chown=app:app /build/backend/node_modules ./node_modules
COPY --from=backend-builder --chown=app:app /build/backend/package.json ./
COPY --from=react-builder --chown=app:app /build/react/dist ./public-react
COPY --from=vue-builder --chown=app:app /build/vue/dist ./public-vue
RUN chown app:app /app

USER app
EXPOSE 8000

HEALTHCHECK --interval=30s --timeout=5s --start-period=30s --retries=3 \
  CMD node -e "const net=require('net');const socket=net.createConnection({port:process.env.PORT||8000});socket.on('connect',()=>{socket.end();process.exit(0)});socket.on('error',()=>process.exit(1))"

CMD ["sh", "-c", "set -eu; case \"${FRONTEND_APP:-vue}\" in vue) ln -sfn /app/public-vue /app/public ;; react) ln -sfn /app/public-react /app/public ;; *) echo \"FRONTEND_APP must be 'vue' or 'react'\" >&2; exit 1 ;; esac; exec node dist/main.js"]
