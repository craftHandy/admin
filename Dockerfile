FROM node:22-alpine AS build

WORKDIR /app

RUN corepack enable
COPY package.json ./
RUN pnpm install --no-frozen-lockfile

COPY . .
ARG VITE_API_BASE_URL
ARG VITE_TENANT_ID=mpb
ENV VITE_API_BASE_URL=${VITE_API_BASE_URL}
ENV VITE_TENANT_ID=${VITE_TENANT_ID}
RUN pnpm build

FROM nginx:1.27-alpine AS runtime
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
