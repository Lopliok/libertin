FROM node:22-alpine
RUN corepack enable pnpm
WORKDIR /app

COPY pnpm-workspace.yaml package.json pnpm-lock.yaml* .npmrc* ./
COPY packages/config/package.json ./packages/config/
COPY packages/db/package.json ./packages/db/
RUN pnpm install --frozen-lockfile --filter @libertin/db...

COPY packages/config ./packages/config
COPY packages/db ./packages/db

CMD ["pnpm", "--filter", "@libertin/db", "migrate"]
