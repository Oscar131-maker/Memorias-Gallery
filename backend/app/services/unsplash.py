"""Cliente mínimo de la API de Unsplash, usado por app/seed.py para poblar
las galerías demo con fotos reales en vez de placeholders.

Solo se usa el Access Key (autenticación pública tipo Client-ID). El Secret
Key de Unsplash es para flujos OAuth completos y no es necesario para las
búsquedas de fotos que usamos aquí, así que no se envía en ninguna llamada.
"""

from __future__ import annotations

import httpx

from app.config import settings

UNSPLASH_API = "https://api.unsplash.com"


def search_photos(query: str, count: int = 10) -> list[dict]:
    if not settings.unsplash_access_key:
        return []

    try:
        with httpx.Client(timeout=15) as client:
            resp = client.get(
                f"{UNSPLASH_API}/search/photos",
                params={"query": query, "per_page": count, "orientation": "landscape"},
                headers={"Authorization": f"Client-ID {settings.unsplash_access_key}"},
            )
            resp.raise_for_status()
            data = resp.json()
    except httpx.HTTPError:
        return []

    resultados = []
    for item in data.get("results", []):
        resultados.append(
            {
                "id": item["id"],
                "url": item["urls"]["regular"],
                "thumb": item["urls"]["small"],
                "autor": item["user"]["name"],
                "autor_url": item["user"]["links"]["html"],
            }
        )
    return resultados
