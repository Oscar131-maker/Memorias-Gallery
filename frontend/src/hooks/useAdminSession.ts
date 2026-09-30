// La sesión de administrador se maneja ahora con el JWT del backend.

import { clearAuthToken, getAuthToken } from '../api/client';

export function adminAutenticado() {
  return !!getAuthToken();
}

export function cerrarSesionAdmin() {
  clearAuthToken();
}
