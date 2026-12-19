# syntax=docker/dockerfile:1
# ---------------------------------------------------------------------------
# Multi-stage production Dockerfile for the React (Vite) frontend
#   deps    -> install exact dependencies from package-lock.json (cached layer)
#   test    -> run unit/component tests + coverage gate (docker build --target test)
#   build   -> produce the optimised static bundle in /app/dist
#   runtime -> tiny nginx image that only contains the static files
# ---------------------------------------------------------------------------

FROM node:22-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund

FROM deps AS test
COPY . .
RUN npm run test:ci

FROM deps AS build
ARG APP_VERSION=dev
ENV VITE_APP_VERSION=${APP_VERSION}
COPY . .
RUN npm run build

FROM nginx:1.27-alpine AS runtime
LABEL org.opencontainers.image.title="devops-react-app" \
      org.opencontainers.image.description="React task board served by nginx"
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
HEALTHCHECK --interval=30s --timeout=3s --retries=3 \
  CMD wget -qO- http://127.0.0.1/ >/dev/null || exit 1
CMD ["nginx", "-g", "daemon off;"]
