# enesnal.com: static site plus the two api/ functions, served by server.mjs.
FROM node:22-alpine
WORKDIR /app
ENV NODE_ENV=production PORT=3000
COPY server.mjs ./
COPY api ./api
COPY . ./public
RUN rm -rf public/api public/server.mjs public/Dockerfile public/vercel.json public/.dockerignore public/.gitignore public/.vercelignore \
 && chown -R node:node /app
USER node
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=3s CMD wget -qO- http://127.0.0.1:3000/healthz >/dev/null || exit 1
CMD ["node", "server.mjs"]
