# The API, the worker and the migrations all run from this image.
FROM node:24-alpine

ENV NODE_ENV=production
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force

COPY drizzle ./drizzle
COPY src ./src

# A new volume copies this owner, so the app can write without being root.
RUN mkdir -p /data/photos && chown node:node /data/photos
USER node

CMD ["node", "src/server.ts"]
