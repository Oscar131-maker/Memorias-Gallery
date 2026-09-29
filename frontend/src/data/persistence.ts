import type { Category, GalleryEvent, GalleryTag, Photo, StudioSettings } from './mockGallery';

// El prototipo no tiene backend todavía, así que usamos localStorage como
// estante-puente para la "base de datos": cualquier pestaña o recarga debe
// ver el mismo estado (publicar en una pestaña, abrir el enlace en otra).
// En producción esto se sustituye por llamadas reales a la API de FastAPI.

const CLAVE = 'memorias-admin-data-v2';

export interface EstadoPersistido {
  eventos: GalleryEvent[];
  categorias: Category[];
  fotos: Photo[];
  tags: GalleryTag[];
  settings?: StudioSettings;
}

export function cargarEstadoPersistido(): EstadoPersistido | null {
  try {
    const crudo = localStorage.getItem(CLAVE);
    if (!crudo) return null;
    return JSON.parse(crudo) as EstadoPersistido;
  } catch {
    return null;
  }
}

export function guardarEstadoPersistido(estado: EstadoPersistido) {
  try {
    localStorage.setItem(CLAVE, JSON.stringify(estado));
  } catch {
    // Almacenamiento no disponible (p. ej. modo incógnito estricto) -- no-op,
    // el prototipo simplemente vuelve a los datos de muestra en ese caso.
  }
}

export function suscribirseACambiosExternos(alCambiar: (estado: EstadoPersistido) => void) {
  const manejador = (e: StorageEvent) => {
    if (e.key !== CLAVE || !e.newValue) return;
    try {
      alCambiar(JSON.parse(e.newValue) as EstadoPersistido);
    } catch {
      // ignorar payloads corruptos
    }
  };
  window.addEventListener('storage', manejador);
  return () => window.removeEventListener('storage', manejador);
}
