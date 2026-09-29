from fastapi import APIRouter, HTTPException, status

from app.config import settings
from app.schemas import LoginRequest, LoginResponse
from app.security import create_access_token

router = APIRouter(prefix="/api/auth", tags=["auth"])


@router.post("/login", response_model=LoginResponse)
def login(payload: LoginRequest):
    if payload.username != settings.admin_username or payload.password != settings.admin_password:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Usuario o contraseña incorrectos")
    return LoginResponse(access_token=create_access_token())
