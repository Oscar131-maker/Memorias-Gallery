from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.deps import get_current_admin, get_db
from app.models import Category, GalleryEvent
from app.schemas import CategoryCreate, CategoryOut

router = APIRouter(prefix="/api/galleries/{gallery_id}/categories", tags=["categories"])


@router.get("", response_model=list[CategoryOut])
def listar(gallery_id: str, db: Session = Depends(get_db), _: str = Depends(get_current_admin)):
    return db.query(Category).filter(Category.event_id == gallery_id).order_by(Category.orden).all()


@router.post("", response_model=CategoryOut, status_code=status.HTTP_201_CREATED)
def crear(
    gallery_id: str, payload: CategoryCreate, db: Session = Depends(get_db), _: str = Depends(get_current_admin)
):
    evento = db.get(GalleryEvent, gallery_id)
    if not evento:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Galería no encontrada")
    orden = db.query(Category).filter(Category.event_id == gallery_id).count()
    categoria = Category(event_id=gallery_id, nombre=payload.nombre, orden=orden)
    db.add(categoria)
    db.commit()
    db.refresh(categoria)
    return categoria


@router.put("/{category_id}", response_model=CategoryOut)
def actualizar(
    gallery_id: str,
    category_id: str,
    payload: CategoryCreate,
    db: Session = Depends(get_db),
    _: str = Depends(get_current_admin),
):
    categoria = db.get(Category, category_id)
    if not categoria or categoria.event_id != gallery_id:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Categoría no encontrada")
    categoria.nombre = payload.nombre
    db.commit()
    db.refresh(categoria)
    return categoria


@router.patch("/{category_id}/orden")
def mover(
    gallery_id: str,
    category_id: str,
    direccion: int,
    db: Session = Depends(get_db),
    _: str = Depends(get_current_admin),
):
    categorias = (
        db.query(Category).filter(Category.event_id == gallery_id).order_by(Category.orden).all()
    )
    idx = next((i for i, c in enumerate(categorias) if c.id == category_id), -1)
    if idx < 0:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Categoría no encontrada")
    idx_destino = idx + direccion
    if idx_destino < 0 or idx_destino >= len(categorias):
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Posición inválida")
    categorias[idx].orden, categorias[idx_destino].orden = (
        categorias[idx_destino].orden,
        categorias[idx].orden,
    )
    db.commit()
    return {"ok": True}


@router.delete("/{category_id}", status_code=status.HTTP_204_NO_CONTENT)
def eliminar(gallery_id: str, category_id: str, db: Session = Depends(get_db), _: str = Depends(get_current_admin)):
    categoria = db.get(Category, category_id)
    if not categoria or categoria.event_id != gallery_id:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Categoría no encontrada")
    db.delete(categoria)
    db.commit()
