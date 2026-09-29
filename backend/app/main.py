from pathlib import Path

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles

from app.config import settings
from app.database import Base, engine
from app.routers import auth, categories, galleries, photos, public, tags
from app.routers import settings as settings_router

if settings.database_url.startswith("sqlite:///"):
    db_path = Path(settings.database_url.removeprefix("sqlite:///"))
    db_path.parent.mkdir(parents=True, exist_ok=True)

Base.metadata.create_all(bind=engine)
Path(settings.uploads_dir).mkdir(parents=True, exist_ok=True)

app = FastAPI(title="Memorias Gallery API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.mount("/media", StaticFiles(directory=settings.uploads_dir), name="media")

# Rutas de la API primero: cualquier request a /api/... o /media/... queda
# resuelto por lo de arriba antes de llegar al catch-all de la SPA de abajo.
app.include_router(auth.router)
app.include_router(galleries.router)
app.include_router(categories.router)
app.include_router(photos.router)
app.include_router(tags.router)
app.include_router(settings_router.router)
app.include_router(public.router)


@app.get("/api/health")
def health():
    return {"status": "ok"}


# Sirve el build de Vite (frontend/dist) desde el mismo proceso, para que un
# único servicio de Railway atienda tanto la API como la SPA. Se activa solo
# si STATIC_DIR apunta a una carpeta que exista (en desarrollo local del
# backend, sin build, esto queda desactivado y el frontend corre aparte).
static_dir = Path(settings.static_dir) if settings.static_dir else None
if static_dir and static_dir.is_dir():
    assets_dir = static_dir / "assets"
    if assets_dir.is_dir():
        app.mount("/assets", StaticFiles(directory=assets_dir), name="spa-assets")

    @app.get("/{full_path:path}")
    def servir_spa(full_path: str):
        # React Router maneja el resto de rutas (/, /:slug, /admin/*) en el
        # cliente -- cualquier ruta que no sea un archivo real cae al
        # index.html de la SPA.
        candidato = static_dir / full_path
        if full_path and candidato.is_file():
            return FileResponse(candidato)
        return FileResponse(static_dir / "index.html")
