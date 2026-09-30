import { request } from './client';
import { mapCategory, mapGallery, mapPhoto } from './helpers';
import type { Category, GalleryEvent, Photo } from '../data/mockGallery';

export async function obtenerGaleriaPublica(slug: string): Promise<GalleryEvent> {
  const data = await request<any>(`/api/public/galleries/${slug}`);
  return mapGallery(data);
}

export async function desbloquearGaleria(slug: string, password: string): Promise<{
  evento: GalleryEvent;
  categorias: Category[];
  fotos: Photo[];
}> {
  const data = await request<any>(`/api/public/galleries/${slug}/unlock`, {
    method: 'POST',
    body: JSON.stringify({ password }),
  });

  const evento = mapGallery(data);
  const categorias = (data.categorias ?? []).map(mapCategory);
  const fotos = (data.fotos ?? []).map(mapPhoto);

  return { evento, categorias, fotos };
}
