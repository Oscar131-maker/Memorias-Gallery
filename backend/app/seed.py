"""Script de siembra: crea galerías demo con fotos reales de Unsplash.

Uso (desde la carpeta backend/, con el entorno virtual activado):
    python -m app.seed
"""

from datetime import datetime, timedelta

from app.database import Base, SessionLocal, engine
from app.models import GalleryEvent, Photo, Tag
from app.services.unsplash import search_photos
from app.utils.slugify import slugify

DEMO = [
    {
        "nombre_evento": "Camila y Mateo",
        "lugar": "Hacienda Los Cerezos, Sonsonate",
        "query": "wedding couple",
        "tag": "Bodas",
        "estado": "publicada",
        "dias": -12,
    },
    {
        "nombre_evento": "XV Años de Valeria",
        "lugar": "Salón Jardines del Rey",
        "query": "quinceanera party",
        "tag": "Cumpleaños",
        "estado": "publicada",
        "dias": -30,
    },
    {
        "nombre_evento": "Bautizo de Emilia",
        "lugar": "Parroquia San José",
        "query": "baptism family",
        "tag": "Bautizos",
        "estado": "borrador",
        "dias": -5,
    },
    {
        "nombre_evento": "Aniversario Corporativo ACME",
        "lugar": "Centro de Convenciones",
        "query": "corporate event",
        "tag": "Aniversarios",
        "estado": "archivada",
        "dias": -180,
    },
]


def obtener_o_crear_tag(db, nombre: str) -> Tag:
    tag = db.query(Tag).filter(Tag.nombre == nombre).first()
    if not tag:
        tag = Tag(nombre=nombre)
        db.add(tag)
        db.commit()
        db.refresh(tag)
    return tag


def poblar() -> None:
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        if db.query(GalleryEvent).count() > 0:
            print("Ya existen galerías en la base de datos -- no se vuelve a sembrar.")
            return

        total_fotos = 0
        for demo in DEMO:
            tag = obtener_o_crear_tag(db, demo["tag"])
            fecha = (datetime.utcnow() + timedelta(days=demo["dias"])).date().isoformat()

            evento = GalleryEvent(
                nombre_evento=demo["nombre_evento"],
                fecha_evento=fecha,
                lugar=demo["lugar"],
                slug=slugify(demo["nombre_evento"]),
                password="memorias2024",
                estado=demo["estado"],
                tags=[tag],
            )
            db.add(evento)
            db.flush()

            fotos_unsplash = search_photos(demo["query"], count=14)
            evento.portada_url = fotos_unsplash[0]["url"] if fotos_unsplash else None

            for indice, foto in enumerate(fotos_unsplash):
                db.add(
                    Photo(
                        event_id=evento.id,
                        tipo="foto",
                        seed=f"{evento.slug}-{indice}",
                        url=foto["url"],
                        is_external=True,
                        orden=indice,
                    )
                )
            db.commit()
            total_fotos += len(fotos_unsplash)
            print(f"Creada galería '{evento.nombre_evento}' con {len(fotos_unsplash)} fotos reales de Unsplash.")

        if total_fotos == 0:
            print("Aviso: no se obtuvo ninguna foto de Unsplash. Revisa UNSPLASH_ACCESS_KEY en tu .env.")
    finally:
        db.close()


if __name__ == "__main__":
    poblar()
