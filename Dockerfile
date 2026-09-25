# ---- Etapa 1: build de la SPA (Vite + React + TypeScript) ----
FROM node:20-alpine AS build
WORKDIR /app

# Instala dependencias primero para aprovechar el cache de capas de Docker.
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci

COPY frontend/ ./
RUN npm run build

# ---- Etapa 2: runtime -- solo el estático ya construido ----
FROM node:20-alpine AS runtime
WORKDIR /app

# "serve" en modo SPA (-s) reescribe cualquier ruta a index.html, necesario
# porque React Router maneja rutas como /:slug, /:slug/galeria y /admin/*
# en el cliente.
RUN npm install -g serve@14

COPY --from=build /app/dist ./dist

ENV PORT=3000
EXPOSE 3000

# Railway inyecta PORT en tiempo de ejecución -- se usa forma shell para
# que la variable se expanda.
CMD ["sh", "-c", "serve -s dist -l ${PORT:-3000}"]
