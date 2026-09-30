// Prototipo de sesión de galería. En producción esto es un JWT de corta
// duración con scope limitado a un solo event_id, emitido por el backend
// al validar la contraseña. Aquí guardamos temporalmente la contraseña en
// sessionStorage para poder recargar el detalle de la galería sin pedirla
// de nuevo. No es ideal en seguridad, pero es funcional para este prototipo.

const clavePrefijo = 'memorias-gallery-session:';

export function galeriaDesbloqueada(slug: string) {
  return sessionStorage.getItem(clavePrefijo + slug) === '1';
}

export function obtenerPasswordGaleria(slug: string) {
  return sessionStorage.getItem(clavePrefijo + slug + ':pwd') ?? '';
}

export function desbloquearGaleria(slug: string, password?: string) {
  sessionStorage.setItem(clavePrefijo + slug, '1');
  if (password) {
    sessionStorage.setItem(clavePrefijo + slug + ':pwd', password);
  }
}
