# Memorias Gallery -- Backend (FastAPI)

API REST para el panel de administración y las galerías públicas. Usa SQLite
como base de datos (un solo archivo, sin servidor externo) y guarda los
archivos subidos en disco, bajo `uploads/`.

## Requisitos

- Python 3.11+

## Puesta en marcha

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate        # Windows
# source .venv/bin/activate   # macOS / Linux

pip install -r requirements.txt

copy .env.example .env        # Windows
# cp .env.example .env        # macOS / Linux
```

Edita `.env` y coloca tus credenciales de Unsplash (usadas solo por el script
de siembra) y cambia `JWT_SECRET` por un valor aleatorio largo antes de
desplegar a producción.

```bash
uvicorn app.main:app --reload --port 8000
```

La API queda disponible en `http://localhost:8000`, con documentación
interactiva (Swagger) en `http://localhost:8000/docs`.

## Sembrar datos de demostración

Crea 4 galerías de ejemplo con fotos reales traídas de la API de Unsplash
(requiere `UNSPLASH_ACCESS_KEY` válido en `.env`):

```bash
python -m app.seed
```

El script no hace nada si ya existen galerías en la base de datos.

## Autenticación

`POST /api/auth/login` con `{"username": "...", "password": "..."}` (valores
definidos en `.env` como `ADMIN_USERNAME` / `ADMIN_PASSWORD`) devuelve un JWT.
Envíalo como `Authorization: Bearer <token>` en el resto de rutas de admin.

Las rutas bajo `/api/public/...` no requieren token: son las que consume la
galería pública (metadata + desbloqueo por contraseña del evento).

## Endpoints principales

| Método | Ruta                                          | Descripción                          |
| ------ | ---------------------------------------------- | ------------------------------------- |
| POST   | `/api/auth/login`                              | Login de administrador                |
| GET    | `/api/galleries`                               | Listar galerías (filtros: q, estado, tag_id) |
| POST   | `/api/galleries`                               | Crear galería                         |
| GET    | `/api/galleries/{id}`                          | Detalle (con categorías y fotos)      |
| PUT    | `/api/galleries/{id}`                          | Editar galería                        |
| PATCH  | `/api/galleries/{id}/estado`                   | Publicar / despublicar / archivar     |
| DELETE | `/api/galleries/{id}`                          | Eliminar galería                      |
| POST   | `/api/galleries/bulk-delete`                   | Eliminar varias                       |
| GET/POST/DELETE | `/api/galleries/{id}/categories`      | Categorías internas (Ceremonia, etc.) |
| GET/POST/DELETE | `/api/galleries/{id}/photos`, `/api/photos/{id}` | Subida y borrado de fotos/videos |
| GET/POST/DELETE | `/api/tags`                           | Etiquetas globales de galería         |
| GET/PUT | `/api/settings`                              | Configuración general del estudio     |
| GET    | `/api/public/galleries/{slug}`                 | Metadata pública (sin contraseña)     |
| POST   | `/api/public/galleries/{slug}/unlock`          | Verifica contraseña y devuelve la galería completa |

## Nota sobre el estado actual del frontend

El frontend (`../frontend`) todavía corre en modo "prototipo": usa datos de
muestra en memoria (`src/data/mockGallery.ts` + `localStorage`) en vez de
llamar a esta API. Este backend queda listo y probado de forma independiente
(vía Swagger / curl / Postman) como base para la siguiente etapa: reemplazar
`AdminDataContext` por llamadas reales a estos endpoints con manejo de
carga/errores.
