import uuid
from datetime import datetime

from sqlalchemy import Boolean, Column, DateTime, ForeignKey, Integer, String, Table
from sqlalchemy.orm import relationship

from app.database import Base


def gen_id() -> str:
    return uuid.uuid4().hex[:12]


# Tabla de asociación muchos-a-muchos entre galerías y etiquetas (GalleryTag
# del lado del frontend). No confundir con Category, que agrupa fotos DENTRO
# de una sola galería (Ceremonia, Recepción, etc.).
gallery_tags = Table(
    "gallery_tags",
    Base.metadata,
    Column("gallery_id", String, ForeignKey("galleries.id", ondelete="CASCADE"), primary_key=True),
    Column("tag_id", String, ForeignKey("tags.id", ondelete="CASCADE"), primary_key=True),
)


class Tag(Base):
    __tablename__ = "tags"

    id = Column(String, primary_key=True, default=gen_id)
    nombre = Column(String, nullable=False, unique=True)
    creado_en = Column(DateTime, default=datetime.utcnow)

    galerias = relationship("GalleryEvent", secondary=gallery_tags, back_populates="tags")


class GalleryEvent(Base):
    __tablename__ = "galleries"

    id = Column(String, primary_key=True, default=gen_id)
    nombre_evento = Column(String, nullable=False)
    fecha_evento = Column(String, nullable=False)  # ISO yyyy-mm-dd
    lugar = Column(String, default="")
    slug = Column(String, nullable=False, unique=True, index=True)
    password = Column(String, nullable=False)
    descargas_habilitadas = Column(Boolean, default=True)
    descarga_por_lote_habilitada = Column(Boolean, default=True)
    fecha_expiracion = Column(String, nullable=True)
    estado = Column(String, default="borrador")  # borrador | publicada | archivada

    # Portada: mismo vocabulario que el prototipo de frontend (seed + tono de
    # bokeh) más una url real opcional cuando ya hay foto/video destacado.
    portada_seed = Column(String, default="")
    portada_tono = Column(String, default="vela")  # vela | vino | noche
    portada_es_video = Column(Boolean, default=False)
    portada_url = Column(String, nullable=True)

    creado_en = Column(DateTime, default=datetime.utcnow)

    tags = relationship("Tag", secondary=gallery_tags, back_populates="galerias")
    categorias = relationship("Category", back_populates="evento", cascade="all, delete-orphan")
    fotos = relationship("Photo", back_populates="evento", cascade="all, delete-orphan")


class Category(Base):
    """Agrupa fotos dentro de una galería (Ceremonia, Recepción, etc.)."""

    __tablename__ = "categories"

    id = Column(String, primary_key=True, default=gen_id)
    event_id = Column(String, ForeignKey("galleries.id", ondelete="CASCADE"), nullable=False)
    nombre = Column(String, nullable=False)
    orden = Column(Integer, default=0)

    evento = relationship("GalleryEvent", back_populates="categorias")
    fotos = relationship("Photo", back_populates="categoria")


class Photo(Base):
    __tablename__ = "photos"

    id = Column(String, primary_key=True, default=gen_id)
    event_id = Column(String, ForeignKey("galleries.id", ondelete="CASCADE"), nullable=False)
    category_id = Column(String, ForeignKey("categories.id", ondelete="SET NULL"), nullable=True)
    tipo = Column(String, default="foto")  # foto | video
    seed = Column(String, default="")
    tono = Column(String, default="vela")
    orden = Column(Integer, default=0)
    url = Column(String, nullable=True)
    is_external = Column(Boolean, default=False)
    creado_en = Column(DateTime, default=datetime.utcnow)

    evento = relationship("GalleryEvent", back_populates="fotos")
    categoria = relationship("Category", back_populates="fotos")


class StudioSettings(Base):
    """Fila única (id=1) con la configuración general del estudio."""

    __tablename__ = "settings"

    id = Column(Integer, primary_key=True, default=1)
    estudio_nombre = Column(String, default="Memorias Films")
    estudio_email = Column(String, default="hola@memoriasfilms.com")
    color_marca = Column(String, default="#5A13AD")
    dias_expiracion_default = Column(Integer, default=90)
