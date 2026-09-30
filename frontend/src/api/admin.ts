import { request, setAuthToken } from './client';
import { mapCategory, mapGallery, mapPhoto, mapSettings, mapTag } from './helpers';
import type { Category, EstadoGaleria, GalleryEvent, GalleryTag, Photo, StudioSettings } from '../data/mockGallery';

export async function login(username: string, password: string) {
  const data = await request<{ access_token: string; token_type: string }>('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ username, password }),
  });
  setAuthToken(data.access_token);
  return data;
}

export async function listarGalerias(params?: { q?: string; estado?: string; tag_id?: string }): Promise<GalleryEvent[]> {
  const search = params ? new URLSearchParams(params as Record<string, string>).toString() : '';
  const data = await request<any[]>(`/api/galleries${search ? `?${search}` : ''}`);
  return data.map(mapGallery);
}

export async function obtenerGaleria(id: string): Promise<GalleryEvent> {
  const data = await request<any>(`/api/galleries/${id}`);
  return mapGallery(data);
}

export async function obtenerDetalleGaleria(
  id: string,
): Promise<{ evento: GalleryEvent; categorias: Category[]; fotos: Photo[] }> {
  const data = await request<any>(`/api/galleries/${id}`);
  return {
    evento: mapGallery(data),
    categorias: (data.categorias ?? []).map(mapCategory),
    fotos: (data.fotos ?? []).map(mapPhoto),
  };
}

export async function crearGaleria(payload: {
  nombreEvento: string;
  fechaEvento: string;
  lugar: string;
  slug: string;
  password: string;
  descargasHabilitadas: boolean;
  descargaPorLoteHabilitada: boolean;
  fechaExpiracion: string | null;
  tagIds: string[];
  estadoInicial?: EstadoGaleria;
}): Promise<GalleryEvent> {
  const data = await request<any>('/api/galleries', {
    method: 'POST',
    body: JSON.stringify({
      nombre_evento: payload.nombreEvento,
      fecha_evento: payload.fechaEvento,
      lugar: payload.lugar,
      slug: payload.slug,
      password: payload.password,
      descargas_habilitadas: payload.descargasHabilitadas,
      descarga_por_lote_habilitada: payload.descargaPorLoteHabilitada,
      fecha_expiracion: payload.fechaExpiracion,
      tag_ids: payload.tagIds,
      estado: payload.estadoInicial,
    }),
  });
  return mapGallery(data);
}

export async function actualizarGaleria(id: string, cambios: Partial<GalleryEvent>): Promise<GalleryEvent> {
  const body: Record<string, any> = {};
  if ('nombreEvento' in cambios) body.nombre_evento = cambios.nombreEvento;
  if ('fechaEvento' in cambios) body.fecha_evento = cambios.fechaEvento;
  if ('lugar' in cambios) body.lugar = cambios.lugar;
  if ('slug' in cambios) body.slug = cambios.slug;
  if ('password' in cambios) body.password = cambios.password;
  if ('descargasHabilitadas' in cambios) body.descargas_habilitadas = cambios.descargasHabilitadas;
  if ('descargaPorLoteHabilitada' in cambios) body.descarga_por_lote_habilitada = cambios.descargaPorLoteHabilitada;
  if ('fechaExpiracion' in cambios) body.fecha_expiracion = cambios.fechaExpiracion;
  if ('estado' in cambios) body.estado = cambios.estado;
  if ('tagIds' in cambios) body.tag_ids = cambios.tagIds;
  if ('portada' in cambios && cambios.portada) {
    body.portada_es_video = cambios.portada.esVideo;
    if (cambios.portada.imagenUrl) body.portada_url = cambios.portada.imagenUrl;
    if (cambios.portada.videoUrl) body.portada_url = cambios.portada.videoUrl;
  }

  const data = await request<any>(`/api/galleries/${id}`, {
    method: 'PUT',
    body: JSON.stringify(body),
  });
  return mapGallery(data);
}

export async function cambiarEstadoGaleria(id: string, estado: EstadoGaleria): Promise<GalleryEvent> {
  const data = await request<any>(`/api/galleries/${id}/estado`, {
    method: 'PATCH',
    body: JSON.stringify({ estado }),
  });
  return mapGallery(data);
}

export async function eliminarGaleria(id: string): Promise<void> {
  await request<void>(`/api/galleries/${id}`, { method: 'DELETE' });
}

export async function eliminarGalerias(ids: string[]): Promise<void> {
  await request<void>('/api/galleries/bulk-delete', {
    method: 'POST',
    body: JSON.stringify({ ids }),
  });
}

export async function listarCategorias(eventId: string): Promise<Category[]> {
  const data = await request<any[]>(`/api/galleries/${eventId}/categories`);
  return data.map(mapCategory);
}

export async function agregarCategoria(eventId: string, nombre: string): Promise<Category> {
  const data = await request<any>(`/api/galleries/${eventId}/categories`, {
    method: 'POST',
    body: JSON.stringify({ nombre }),
  });
  return mapCategory(data);
}

export async function renombrarCategoria(eventId: string, categoryId: string, nombre: string): Promise<Category> {
  const data = await request<any>(`/api/galleries/${eventId}/categories/${categoryId}`, {
    method: 'PUT',
    body: JSON.stringify({ nombre }),
  });
  return mapCategory(data);
}

export async function moverCategoria(eventId: string, categoryId: string, direccion: -1 | 1): Promise<void> {
  await request<void>(`/api/galleries/${eventId}/categories/${categoryId}/orden?direccion=${direccion}`, {
    method: 'PATCH',
  });
}

export async function eliminarCategoria(eventId: string, categoryId: string): Promise<void> {
  await request<void>(`/api/galleries/${eventId}/categories/${categoryId}`, { method: 'DELETE' });
}

export async function listarFotos(eventId: string): Promise<Photo[]> {
  const data = await request<any[]>(`/api/galleries/${eventId}/photos`);
  return data.map(mapPhoto);
}

export async function subirFotos(
  eventId: string,
  categoryId: string | null,
  files: File[],
): Promise<Photo[]> {
  const form = new FormData();
  if (categoryId) form.append('category_id', categoryId);
  files.forEach((file) => form.append('files', file));
  const data = await request<any[]>(`/api/galleries/${eventId}/photos`, {
    method: 'POST',
    body: form,
  });
  return data.map(mapPhoto);
}

export async function asignarCategoriaFoto(photoId: string, categoryId: string | null): Promise<void> {
  const form = new FormData();
  if (categoryId) form.append('category_id', categoryId);
  await request<void>(`/api/photos/${photoId}/category`, {
    method: 'PATCH',
    body: form,
  });
}

export async function eliminarFoto(photoId: string): Promise<void> {
  await request<void>(`/api/photos/${photoId}`, { method: 'DELETE' });
}

export async function subirCover(eventId: string, file: File): Promise<GalleryEvent> {
  const form = new FormData();
  form.append('file', file);
  const data = await request<any>(`/api/galleries/${eventId}/cover`, {
    method: 'POST',
    body: form,
  });
  return mapGallery(data);
}

export async function listarTags(): Promise<GalleryTag[]> {
  const data = await request<any[]>('/api/tags');
  return data.map(mapTag);
}

export async function agregarTag(nombre: string): Promise<GalleryTag> {
  const data = await request<any>('/api/tags', {
    method: 'POST',
    body: JSON.stringify({ nombre }),
  });
  return mapTag(data);
}

export async function eliminarTag(tagId: string): Promise<void> {
  await request<void>(`/api/tags/${tagId}`, { method: 'DELETE' });
}

export async function contarGaleriasPorTag(tagId: string): Promise<number> {
  const data = await request<{ count: number }>(`/api/tags/${tagId}/count`);
  return data.count;
}

export async function obtenerSettings(): Promise<StudioSettings> {
  const data = await request<any>('/api/settings');
  return mapSettings(data);
}

export async function actualizarSettings(cambios: Partial<StudioSettings>): Promise<StudioSettings> {
  const body: Record<string, any> = {};
  if ('estudioNombre' in cambios) body.estudio_nombre = cambios.estudioNombre;
  if ('estudioEmail' in cambios) body.estudio_email = cambios.estudioEmail;
  if ('colorMarca' in cambios) body.color_marca = cambios.colorMarca;
  if ('diasExpiracionDefault' in cambios) body.dias_expiracion_default = cambios.diasExpiracionDefault;
  const data = await request<any>('/api/settings', {
    method: 'PUT',
    body: JSON.stringify(body),
  });
  return mapSettings(data);
}
