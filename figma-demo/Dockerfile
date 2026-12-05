FROM node:22-alpine AS build
WORKDIR /app/figma-demo
RUN corepack enable
COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile
COPY . .
COPY --from=wiki . /app/llm-wiki/wiki
COPY --from=assets . /app/public
RUN pnpm build

FROM nginx:alpine3.21
COPY nginx/default.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/figma-demo/dist /usr/share/nginx/html
