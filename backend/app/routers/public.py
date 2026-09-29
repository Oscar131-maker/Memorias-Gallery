from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.deps import get_db
from app.models import GalleryEvent
from app.schemas import GalleryDetail, UnlockRequest

router = APIRouter(prefix="/api/public/galleries", tags=["public"])


@router.get("/{slug}")
def obtener_meta(slug: str, db: Session = Depends(get_db)):
    """Metadata pública sin contraseña -- usada por el landing de la galería
    (hero, nombre del evento) antes de que la contraseña sea verificada."""
    evento = db.query(GalleryEvent).filter(GalleryEvent.slug == slug).first()
    if not evento or evento.estado != "publicada":
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Galería no encontrada")
    return {
        "nombre_evento": evento.nombre_evento,
        "fecha_evento": evento.fecha_evento,
        "lugar": evento.lugar,
        "slug": evento.slug,
        "portada_seed": evento.portada_seed,
        "portada_tono": evento.portada_tono,
        "portada_es_video": evento.portada_es_video,
        "portada_url": evento.portada_url,
    }


@router.post("/{slug}/unlock", response_model=GalleryDetail)
def desbloquear(slug: str, payload: UnlockRequest, db: Session = Depends(get_db)):
    evento = db.query(GalleryEvent).filter(GalleryEvent.slug == slug).first()
    if not evento or evento.estado != "publicada":
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Galería no encontrada")
    if payload.password != evento.password:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Contraseña incorrecta")
    return evento
