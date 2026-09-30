import shutil
from pathlib import Path
from typing import Optional
from uuid import uuid4

from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile, status
from sqlalchemy.orm import Session

from app.config import settings
from app.deps import get_current_admin, get_db
from app.models import GalleryEvent, Photo
from app.schemas import PhotoOut

router = APIRouter(tags=["photos"])

UPLOADS_ROOT = Path(settings.uploads_dir)


def _tipo_desde_content_type(content_type: str) -> str:
    return "video" if content_type.startswith("video/") else "foto"


@router.get("/api/galleries/{gallery_id}/photos", response_model=list[PhotoOut])
def listar_fotos(gallery_id: str, db: Session = Depends(get_db), _: str = Depends(get_current_admin)):
    return db.query(Photo).filter(Photo.event_id == gallery_id).order_by(Photo.orden).all()


@router.post(
    "/api/galleries/{gallery_id}/photos", response_model=list[PhotoOut], status_code=status.HTTP_201_CREATED
)
async def subir_fotos(
    gallery_id: str,
    files: list[UploadFile] = File(...),
    category_id: Optional[str] = Form(default=None),
    db: Session = Depends(get_db),
    _: str = Depends(get_current_admin),
):
    """Sube uno o más archivos (fotos o videos) para una galería.

    Nota de arquitectura: en un backend a mayor escala, cada archivo se
    subiría directo a un object storage (S3/R2) vía presigned URL, y esta
    ruta solo registraría metadata. Para esta app (bajo volumen, un solo
    servidor) guardamos el archivo directo en disco bajo uploads/.
    """
    evento = db.get(GalleryEvent, gallery_id)
    if not evento:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Galería no encontrada")

    carpeta = UPLOADS_ROOT / gallery_id
    carpeta.mkdir(parents=True, exist_ok=True)

    orden_base = db.query(Photo).filter(Photo.event_id == gallery_id).count()
    creadas: list[Photo] = []

    for indice, archivo in enumerate(files):
        extension = Path(archivo.filename or "").suffix or ".jpg"
        nombre_final = f"{uuid4().hex}{extension}"
        destino = carpeta / nombre_final
        with destino.open("wb") as buffer:
            shutil.copyfileobj(archivo.file, buffer)

        foto = Photo(
            event_id=gallery_id,
            category_id=category_id,
            tipo=_tipo_desde_content_type(archivo.content_type or ""),
            seed=nombre_final,
            url=f"/media/{gallery_id}/{nombre_final}",
            is_external=False,
            orden=orden_base + indice,
        )
        db.add(foto)
        creadas.append(foto)

    db.commit()
    for foto in creadas:
        db.refresh(foto)
    return creadas


@router.patch("/api/photos/{photo_id}/category")
def asignar_categoria(
    photo_id: str,
    category_id: Optional[str] = Form(default=None),
    db: Session = Depends(get_db),
    _: str = Depends(get_current_admin),
):
    foto = db.get(Photo, photo_id)
    if not foto:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Archivo no encontrado")
    foto.category_id = category_id or None
    db.commit()
    return {"ok": True}


@router.delete("/api/photos/{photo_id}", status_code=status.HTTP_204_NO_CONTENT)
def eliminar_foto(photo_id: str, db: Session = Depends(get_db), _: str = Depends(get_current_admin)):
    foto = db.get(Photo, photo_id)
    if not foto:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Archivo no encontrado")
    if not foto.is_external and foto.seed:
        ruta = UPLOADS_ROOT / foto.event_id / foto.seed
        ruta.unlink(missing_ok=True)
    db.delete(foto)
    db.commit()
