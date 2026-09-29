# ---- Etapa 1: build de la SPA (Vite + React + TypeScript) ----
FROM node:20-alpine AS frontend-build
WORKDIR /app

# Instala dependencias primero para aprovechar el cache de capas de Docker.
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci

COPY frontend/ ./
RUN npm run build

# ---- Etapa 2: runtime -- API (FastAPI) + SPA ya construida, un solo proceso ----
FROM python:3.11-slim AS runtime
WORKDIR /app

COPY backend/requirements.txt ./requirements.txt
RUN pip install --no-cache-dir -r requirements.txt

COPY backend/app ./app

# El build de Vite queda embebido en la imagen y se sirve directo desde
# FastAPI (ver app/main.py -- STATIC_DIR), así Railway solo necesita
# desplegar un único servicio para frontend + backend.
COPY --from=frontend-build /app/dist ./static

ENV STATIC_DIR=/app/static
ENV UPLOADS_DIR=/app/uploads
ENV DATABASE_URL=sqlite:////app/data/memorias.db
ENV PORT=8000
EXPOSE 8000

# Railway inyecta PORT en tiempo de ejecución -- se usa forma shell para que
# la variable se expanda. Nota: /app/data y /app/uploads deben montarse como
# Volume en Railway para que la base de datos y los archivos subidos
# sobrevivan a los redeploys (el filesystem del contenedor es efímero).
CMD ["sh", "-c", "uvicorn app.main:app --host 0.0.0.0 --port ${PORT:-8000}"]
