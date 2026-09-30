from datetime import datetime
from typing import Optional

from pydantic import BaseModel, ConfigDict, Field


class TagOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: str
    nombre: str


class TagCreate(BaseModel):
    nombre: str


class CategoryOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: str
    nombre: str
    orden: int


class CategoryCreate(BaseModel):
    nombre: str


class PhotoOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: str
    event_id: str
    category_id: Optional[str] = None
    tipo: str
    seed: str
    tono: str
    orden: int
    url: Optional[str] = None
    is_external: bool


class GalleryOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: str
    nombre_evento: str
    fecha_evento: str
    lugar: str
    slug: str
    descargas_habilitadas: bool
    descarga_por_lote_habilitada: bool
    fecha_expiracion: Optional[str] = None
    estado: str
    portada_seed: str
    portada_tono: str
    portada_es_video: bool
    portada_url: Optional[str] = None
    creado_en: datetime
    tags: list[TagOut] = []


class GalleryDetail(GalleryOut):
    categorias: list[CategoryOut] = []
    fotos: list[PhotoOut] = []


class GalleryCreate(BaseModel):
    nombre_evento: str
    fecha_evento: str
    lugar: str = ""
    slug: str
    password: str
    descargas_habilitadas: bool = True
    descarga_por_lote_habilitada: bool = True
    fecha_expiracion: Optional[str] = None
    estado: str = "borrador"
    tag_ids: list[str] = Field(default_factory=list)


class GalleryUpdate(BaseModel):
    nombre_evento: Optional[str] = None
    fecha_evento: Optional[str] = None
    lugar: Optional[str] = None
    slug: Optional[str] = None
    password: Optional[str] = None
    descargas_habilitadas: Optional[bool] = None
    descarga_por_lote_habilitada: Optional[bool] = None
    fecha_expiracion: Optional[str] = None
    estado: Optional[str] = None
    tag_ids: Optional[list[str]] = None
    portada_es_video: Optional[bool] = None
    portada_url: Optional[str] = None


class EstadoUpdate(BaseModel):
    estado: str


class BulkDelete(BaseModel):
    ids: list[str]


class LoginRequest(BaseModel):
    username: str
    password: str


class LoginResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"


class UnlockRequest(BaseModel):
    password: str


class SettingsOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    estudio_nombre: str
    estudio_email: str
    color_marca: str
    dias_expiracion_default: int


class SettingsUpdate(BaseModel):
    estudio_nombre: Optional[str] = None
    estudio_email: Optional[str] = None
    color_marca: Optional[str] = None
    dias_expiracion_default: Optional[int] = None
