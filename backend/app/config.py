from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Configuración de la app, cargada desde variables de entorno / .env."""

    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    admin_username: str = "equipo"
    admin_password: str = "memorias-admin"

    jwt_secret: str = "cambia-esto-en-produccion"
    jwt_algorithm: str = "HS256"
    jwt_expire_minutes: int = 60 * 12

    database_url: str = "sqlite:///./memorias.db"

    unsplash_access_key: str = ""
    unsplash_secret_key: str = ""

    cors_origins: list[str] = ["http://localhost:5173"]

    uploads_dir: str = "uploads"

    # Carpeta con el build de Vite (frontend/dist) para servir la SPA desde el
    # mismo proceso de FastAPI en producción (un solo servicio en Railway).
    # Se deja vacío en desarrollo local del backend, donde el frontend corre
    # aparte con "npm run dev".
    static_dir: str = ""


settings = Settings()
