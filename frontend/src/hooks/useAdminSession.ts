// Prototipo de sesión de administrador. En producción es un JWT de admin
// estándar (login usuario/contraseña del equipo de Memorias), con un scope
// totalmente distinto al JWT de sesión de galería del cliente.

const CLAVE = 'memorias-admin-session';

// Credenciales de muestra para el prototipo -- en producción viven en el
// backend, hasheadas, nunca en el cliente.
export const CREDENCIALES_DEMO = { usuario: 'equipo', password: 'memorias-admin' };

export function adminAutenticado() {
  return sessionStorage.getItem(CLAVE) === '1';
}

export function iniciarSesionAdmin() {
  sessionStorage.setItem(CLAVE, '1');
}

export function cerrarSesionAdmin() {
  sessionStorage.removeItem(CLAVE);
}
