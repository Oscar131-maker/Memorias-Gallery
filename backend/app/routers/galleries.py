import shutil
from pathlib import Path
from typing import Optional

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile, status
from sqlalchemy.orm import Session

from app.config import settings
from app.deps import get_current_admin, get_db
from app.models import GalleryEvent, Tag
from app.schemas import BulkDelete, EstadoUpdate, GalleryCreate, GalleryDetail, GalleryOut, GalleryUpdate
from app.utils.slugify import slugify

UPLOADS_ROOT = Path(settings.uploads_dir)

router = APIRouter(prefix="/api/galleries", tags=["galleries"])


def _get_or_404(db: Session, gallery_id: str) -> GalleryEvent:
    evento = db.get(GalleryEvent, gallery_id)
    if not evento:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Galería no encontrada")
    return evento


@router.get("", response_model=list[GalleryOut])
def listar_galerias(
    q: Optional[str] = None,
    estado: Optional[str] = None,
    tag_id: Optional[str] = None,
    db: Session = Depends(get_db),
    _: str = Depends(get_current_admin),
):
    query = db.query(GalleryEvent)
    if estado:
        query = query.filter(GalleryEvent.estado == estado)
    if q:
        like = f"%{q.lower()}%"
        query = query.filter(GalleryEvent.nombre_evento.ilike(like) | GalleryEvent.slug.ilike(like))
    if tag_id:
        query = query.filter(GalleryEvent.tags.any(Tag.id == tag_id))
    return query.order_by(GalleryEvent.creado_en.desc()).all()


@router.post("", response_model=GalleryOut, status_code=status.HTTP_201_CREATED)
def crear_galeria(payload: GalleryCreate, db: Session = Depends(get_db), _: str = Depends(get_current_admin)):
    slug = slugify(payload.slug or payload.nombre_evento)
    if db.query(GalleryEvent).filter(GalleryEvent.slug == slug).first():
        raise HTTPException(status.HTTP_409_CONFLICT, "Ese slug ya está en uso")

    evento = GalleryEvent(
        nombre_evento=payload.nombre_evento,
        fecha_evento=payload.fecha_evento,
        lugar=payload.lugar,
        slug=slug,
        password=payload.password,
        descargas_habilitadas=payload.descargas_habilitadas,
        descarga_por_lote_habilitada=payload.descarga_por_lote_habilitada,
        fecha_expiracion=payload.fecha_expiracion,
        estado=payload.estado,
        portada_seed=slug,
    )
    if payload.tag_ids:
        evento.tags = db.query(Tag).filter(Tag.id.in_(payload.tag_ids)).all()

    db.add(evento)
    db.commit()
    db.refresh(evento)
    return evento


@router.get("/{gallery_id}", response_model=GalleryDetail)
def obtener_galeria(gallery_id: str, db: Session = Depends(get_db), _: str = Depends(get_current_admin)):
    return _get_or_404(db, gallery_id)


@router.put("/{gallery_id}", response_model=GalleryOut)
def actualizar_galeria(
    gallery_id: str, payload: GalleryUpdate, db: Session = Depends(get_db), _: str = Depends(get_current_admin)
):
    evento = _get_or_404(db, gallery_id)
    datos = payload.model_dump(exclude_unset=True, exclude={"tag_ids"})

    if "slug" in datos:
        nuevo_slug = slugify(datos["slug"])
        conflicto = (
            db.query(GalleryEvent)
            .filter(GalleryEvent.slug == nuevo_slug, GalleryEvent.id != gallery_id)
            .first()
        )
        if conflicto:
            raise HTTPException(status.HTTP_409_CONFLICT, "Ese slug ya está en uso")
        datos["slug"] = nuevo_slug

    for campo, valor in datos.items():
        setattr(evento, campo, valor)

    if payload.tag_ids is not None:
        evento.tags = db.query(Tag).filter(Tag.id.in_(payload.tag_ids)).all()

    db.commit()
    db.refresh(evento)
    return evento


@router.patch("/{gallery_id}/estado", response_model=GalleryOut)
def cambiar_estado(
    gallery_id: str, payload: EstadoUpdate, db: Session = Depends(get_db), _: str = Depends(get_current_admin)
):
    evento = _get_or_404(db, gallery_id)
    evento.estado = payload.estado
    db.commit()
    db.refresh(evento)
    return evento


@router.post("/{gallery_id}/cover", response_model=GalleryOut)
async def subir_cover(
    gallery_id: str,
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    _: str = Depends(get_current_admin),
):
    """Sube/reemplaza la imagen o video de portada de una galería."""
    evento = _get_or_404(db, gallery_id)
    carpeta = UPLOADS_ROOT / gallery_id
    carpeta.mkdir(parents=True, exist_ok=True)

    # Limpia cover anterior si existe.
    if evento.portada_url and evento.portada_url.startswith(f"/media/{gallery_id}/cover"):
        vieja = UPLOADS_ROOT / gallery_id / Path(evento.portada_url).name
        vieja.unlink(missing_ok=True)

    extension = Path(file.filename or "").suffix or ".jpg"
    nombre_final = f"cover{extension}"
    destino = carpeta / nombre_final
    with destino.open("wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    evento.portada_url = f"/media/{gallery_id}/{nombre_final}"
    evento.portada_es_video = file.content_type is not None and file.content_type.startswith("video/")
    db.commit()
    db.refresh(evento)
    return evento


@router.delete("/{gallery_id}", status_code=status.HTTP_204_NO_CONTENT)
def eliminar_galeria(gallery_id: str, db: Session = Depends(get_db), _: str = Depends(get_current_admin)):
    evento = _get_or_404(db, gallery_id)
    db.delete(evento)
    db.commit()


@router.post("/bulk-delete", status_code=status.HTTP_204_NO_CONTENT)
def eliminar_varias(payload: BulkDelete, db: Session = Depends(get_db), _: str = Depends(get_current_admin)):
    db.query(GalleryEvent).filter(GalleryEvent.id.in_(payload.ids)).delete(synchronize_session=False)
    db.commit()
