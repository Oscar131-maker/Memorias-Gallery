from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.deps import get_current_admin, get_db
from app.models import StudioSettings
from app.schemas import SettingsOut, SettingsUpdate

router = APIRouter(prefix="/api/settings", tags=["settings"])


def _get_singleton(db: Session) -> StudioSettings:
    registro = db.get(StudioSettings, 1)
    if not registro:
        registro = StudioSettings(id=1)
        db.add(registro)
        db.commit()
        db.refresh(registro)
    return registro


@router.get("", response_model=SettingsOut)
def obtener(db: Session = Depends(get_db), _: str = Depends(get_current_admin)):
    return _get_singleton(db)


@router.put("", response_model=SettingsOut)
def actualizar(payload: SettingsUpdate, db: Session = Depends(get_db), _: str = Depends(get_current_admin)):
    registro = _get_singleton(db)
    for campo, valor in payload.model_dump(exclude_unset=True).items():
        setattr(registro, campo, valor)
    db.commit()
    db.refresh(registro)
    return registro
