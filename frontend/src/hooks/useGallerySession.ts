// Prototipo de sesión de galería. En producción esto es un JWT de corta
// duración con scope limitado a un solo event_id, emitido por el backend
// al validar la contraseña. Aquí simulamos solo el estado de "desbloqueada".

const clavePrefijo = 'memorias-gallery-session:';

export function galeriaDesbloqueada(slug: string) {
  return sessionStorage.getItem(clavePrefijo + slug) === '1';
}

export function desbloquearGaleria(slug: string) {
  sessionStorage.setItem(clavePrefijo + slug, '1');
}
