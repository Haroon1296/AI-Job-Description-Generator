# Build from the repository root, not from client/:
#   docker build -f client/Dockerfile -t jd-client .
FROM node:22-alpine AS build

WORKDIR /app

COPY package.json package-lock.json ./
COPY shared/package.json ./shared/
COPY server/package.json ./server/
COPY client/package.json ./client/

RUN npm ci

COPY shared/ ./shared/
COPY client/ ./client/

# Baked in at build time. The API URL is public by nature; the OpenAI key is not
# here and must never be — anything VITE_-prefixed ships to the browser.
ARG VITE_API_URL=""
ENV VITE_API_URL=$VITE_API_URL

RUN npm run build --workspace client

FROM nginx:1.27-alpine

COPY client/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/client/dist /usr/share/nginx/html

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
