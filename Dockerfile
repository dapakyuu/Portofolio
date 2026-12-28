# ---------- Tahap 1: build React (Vite) ----------
FROM node:22-alpine AS build
WORKDIR /app

# Install dependency dulu agar layer ini ter-cache selama package*.json tidak berubah
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund

COPY . .
RUN npm run build

# ---------- Tahap 2: server CMS (hanya melayani /api) ----------
FROM node:22-alpine AS cms
WORKDIR /app
COPY package.json ./
COPY server ./server
# satu-satunya paket yang dipakai server, dan tidak membawa paket lain
COPY --from=build /app/node_modules/nodemailer ./node_modules/nodemailer
COPY public/content/site.json ./public/content/site.json
RUN mkdir -p /data && chown node:node /data
USER node
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=5s --retries=3 \
  CMD wget -q --spider http://127.0.0.1:3000/api/sehat || exit 1
CMD ["node", "server/index.js"]

# ---------- Tahap 3: sajikan file statis dengan Nginx (tahap bawaan) ----------
FROM nginx:1.27-alpine AS web

# Volume CMS dipasang di sini (hanya baca). Pemiliknya disamakan dengan user node di tahap cms.
RUN mkdir -p /data && chown 1000:1000 /data

COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 80

HEALTHCHECK --interval=30s --timeout=5s --start-period=5s --retries=3 \
  CMD wget -q --spider http://127.0.0.1/healthz || exit 1
