FROM node:22-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
# NEXT_PUBLIC_* values are baked in at build time
ARG NEXT_PUBLIC_BACKEND_URL=http://localhost:9000
ENV NEXT_PUBLIC_BACKEND_URL=$NEXT_PUBLIC_BACKEND_URL
ARG NEXT_PUBLIC_SITE_URL=http://localhost:3000
ENV NEXT_PUBLIC_SITE_URL=$NEXT_PUBLIC_SITE_URL
# prod, staging or local. Only prod lets search engines in (robots.txt, sitemap, meta robots).
ARG NEXT_PUBLIC_SITE_ENV=local
ENV NEXT_PUBLIC_SITE_ENV=$NEXT_PUBLIC_SITE_ENV
RUN npm run build

FROM node:22-alpine
WORKDIR /app
ENV NODE_ENV=production
# Listen on every interface. Docker sets HOSTNAME to the container ID, and Next's standalone
# server would otherwise bind only to that, so a health check on 127.0.0.1 would fail.
ENV HOSTNAME=0.0.0.0
COPY --from=build /app/.next/standalone ./
COPY --from=build /app/.next/static ./.next/static
COPY --from=build /app/public ./public
EXPOSE 3000
CMD ["node", "server.js"]
