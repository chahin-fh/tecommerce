# syntax=docker/dockerfile:1
FROM node:22-bookworm-slim AS build
WORKDIR /app
COPY package.json package-lock.json .npmrc ./
RUN --mount=type=cache,target=/root/.npm npm ci --no-audit --no-fund
COPY . .
ENV NODE_ENV=production
RUN npm run build

FROM node:22-bookworm-slim
WORKDIR /app
ENV NODE_ENV=production
COPY package.json package-lock.json .npmrc ./
RUN --mount=type=cache,target=/root/.npm npm ci --omit=dev --no-audit --no-fund
COPY --from=build /app/.medusa/server ./
# Uploaded photos live in static/, on a Docker volume. Medusa also creates an
# empty migrations folder in each of its packages when it migrates.
RUN mkdir -p static && chown node:node static node_modules/@medusajs/*/dist
USER node
EXPOSE 9000
CMD ["sh", "-c", "npx medusa db:migrate && exec npx medusa start"]
