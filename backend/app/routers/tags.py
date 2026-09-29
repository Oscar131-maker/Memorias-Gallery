from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.deps import get_current_admin, get_db
from app.models import Tag, gallery_tags
from app.schemas import TagCreate, TagOut

router = APIRouter(prefix="/api/tags", tags=["tags"])


@router.get("", response_model=list[TagOut])
def listar_tags(db: Session = Depends(get_db), _: str = Depends(get_current_admin)):
    return db.query(Tag).order_by(Tag.nombre).all()


@router.post("", response_model=TagOut, status_code=status.HTTP_201_CREATED)
def crear_tag(payload: TagCreate, db: Session = Depends(get_db), _: str = Depends(get_current_admin)):
    existente = db.query(Tag).filter(func.lower(Tag.nombre) == payload.nombre.strip().lower()).first()
    if existente:
        return existente
    tag = Tag(nombre=payload.nombre.strip())
    db.add(tag)
    db.commit()
    db.refresh(tag)
    return tag


@router.delete("/{tag_id}", status_code=status.HTTP_204_NO_CONTENT)
def eliminar_tag(tag_id: str, db: Session = Depends(get_db), _: str = Depends(get_current_admin)):
    tag = db.get(Tag, tag_id)
    if not tag:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Categoría no encontrada")
    db.delete(tag)
    db.commit()


@router.get("/{tag_id}/count")
def contar_uso(tag_id: str, db: Session = Depends(get_db), _: str = Depends(get_current_admin)):
    total = db.query(gallery_tags).filter(gallery_tags.c.tag_id == tag_id).count()
    return {"count": total}
