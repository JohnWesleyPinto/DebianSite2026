FROM node:20-alpine AS build

WORKDIR /app

RUN npm install -g pnpm

COPY package.json pnpm-lock.yaml* package-lock.json* ./
COPY patches ./patches

RUN pnpm install --frozen-lockfile || pnpm install || npm install --legacy-peer-deps

COPY . .

RUN pnpm run build

FROM node:20-alpine

WORKDIR /app

# Copy build artifacts and dependencies
COPY --from=build /app/dist ./dist
COPY --from=build /app/package.json ./package.json
COPY --from=build /app/node_modules ./node_modules

# Expose default port 5000
EXPOSE 5000

ENV PORT=5000
ENV NODE_ENV=production

CMD ["node", "dist/index.js"]
