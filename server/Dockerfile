# Build from the repository root, not from server/:
#   docker build -f server/Dockerfile -t jd-server .
# The server imports @jd/shared, so the build context has to include it.
FROM node:22-alpine

ENV NODE_ENV=production
WORKDIR /app

# Manifests first so a source-only change does not reinstall dependencies.
COPY package.json package-lock.json ./
COPY shared/package.json ./shared/
COPY server/package.json ./server/
COPY client/package.json ./client/

# Installs every workspace's production dependencies. Scoping this to the server
# workspace would produce a smaller image, but this form is the one that behaves
# consistently across npm versions, and the client's runtime deps are small.
RUN npm ci --omit=dev

COPY shared/ ./shared/
COPY server/ ./server/

# Never run as root in a container.
USER node

EXPOSE 5000

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s \
  CMD node -e "fetch('http://localhost:5000/api/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"

CMD ["node", "server/src/server.js"]
