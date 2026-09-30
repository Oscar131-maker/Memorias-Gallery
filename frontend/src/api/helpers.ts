import type {
  Category,
  EstadoGaleria,
  GalleryEvent,
  GalleryTag,
  Photo,
  StudioSettings,
  TipoMedia,
} from '../data/mockGallery';

export function mediaUrl(pathOrUrl: string): string {
  if (!pathOrUrl) return '';
  if (pathOrUrl.startsWith('http://') || pathOrUrl.startsWith('https://') || pathOrUrl.startsWith('data:')) {
    return pathOrUrl;
  }
  const base = (import.meta.env.VITE_API_URL as string | undefined) ?? window.location.origin;
  return `${base}${pathOrUrl}`;
}

export function extensionDesdeUrl(url: string): string | null {
  if (url.startsWith('data:')) {
    const match = /^data:([a-z]+)\/([a-z0-9.+-]+);/i.exec(url);
    if (!match) return null;
    const subtipo = match[2].toLowerCase();
    if (subtipo === 'jpeg') return 'jpg';
    if (subtipo === 'quicktime') return 'mov';
    return subtipo;
  }
  const match = /\.([a-z0-9]+)(?:[?#]|$)/i.exec(new URL(url, window.location.href).pathname);
  return match ? match[1].toLowerCase() : null;
}

export function mapGallery(raw: any): GalleryEvent {
  const portada = {
    seed: Number(raw.portada_seed ?? raw.portada?.seed) || 1,
    tono: (raw.portada_tono ?? raw.portada?.tono ?? 'vela') as GalleryEvent['portada']['tono'],
    esVideo: raw.portada_es_video ?? raw.portada?.esVideo ?? false,
    imagenUrl: undefined as string | undefined,
    videoUrl: undefined as string | undefined,
  };
  const urlPortada = raw.portada_url ?? raw.portada?.imagenUrl ?? raw.portada?.videoUrl ?? undefined;
  if (urlPortada) {
    if (portada.esVideo) {
      portada.videoUrl = mediaUrl(urlPortada);
    } else {
      portada.imagenUrl = mediaUrl(urlPortada);
    }
  }

  return {
    id: raw.id,
    slug: raw.slug,
    nombreEvento: raw.nombre_evento ?? raw.nombreEvento,
    fechaEvento: raw.fecha_evento ?? raw.fechaEvento,
    lugar: raw.lugar ?? '',
    password: raw.password,
    descargasHabilitadas: raw.descargas_habilitadas ?? raw.descargasHabilitadas ?? true,
    descargaPorLoteHabilitada: raw.descarga_por_lote_habilitada ?? raw.descargaPorLoteHabilitada ?? true,
    fechaExpiracion: raw.fecha_expiracion ?? raw.fechaExpiracion ?? null,
    estado: (raw.estado ?? 'borrador') as EstadoGaleria,
    portada,
    tagIds: Array.isArray(raw.tags)
      ? raw.tags.map((t: any) => t.id)
      : raw.tag_ids ?? raw.tagIds ?? [],
    creadoEn: raw.creado_en ? new Date(raw.creado_en).getTime() : Date.now(),
  };
}

export function mapCategory(raw: any): Category {
  return {
    id: raw.id,
    eventId: raw.event_id ?? raw.eventId,
    nombre: raw.nombre,
    orden: raw.orden ?? 0,
  };
}

export function mapPhoto(raw: any): Photo {
  const url = raw.url ? mediaUrl(raw.url) : undefined;
  return {
    id: raw.id,
    eventId: raw.event_id ?? raw.eventId,
    categoryId: raw.category_id ?? raw.categoryId ?? null,
    tipo: (raw.tipo ?? 'foto') as TipoMedia,
    seed: Number(raw.seed) || 1,
    tono: (raw.tono ?? 'vela') as Photo['tono'],
    aspecto: 1,
    url,
  };
}

export function mapTag(raw: any): GalleryTag {
  return { id: raw.id, nombre: raw.nombre };
}

export function mapSettings(raw: any): StudioSettings {
  return {
    estudioNombre: raw.estudio_nombre ?? raw.estudioNombre ?? 'Memorias Films',
    estudioEmail: raw.estudio_email ?? raw.estudioEmail ?? 'hola@memoriasfilms.com',
    colorMarca: raw.color_marca ?? raw.colorMarca ?? '#5A13AD',
    diasExpiracionDefault: raw.dias_expiracion_default ?? raw.diasExpiracionDefault ?? 90,
  };
}
