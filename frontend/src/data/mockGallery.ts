// Datos de muestra para el prototipo de diseño. En producción esto vendrá
// del backend (FastAPI) y las fotos serán URLs firmadas al object storage.
// AdminDataContext usa estos arrays como estado inicial en memoria.

export type Tono = 'vela' | 'vino' | 'noche';
export type EstadoGaleria = 'borrador' | 'publicada' | 'archivada';
export type TipoMedia = 'foto' | 'video';

export interface Portada {
  seed: number;
  tono: Tono;
  /** true si la portada destacada es un video de fondo en vez de una imagen. */
  esVideo?: boolean;
  /** Data URL de la imagen destacada subida por el estudio, si hay una. */
  imagenUrl?: string;
  /** Data URL del video de fondo subido por el estudio, si hay uno. */
  videoUrl?: string;
}

/**
 * Etiqueta de galería (nivel evento) -- concepto tipo "categorías de WordPress":
 * global, reutilizable entre distintas galerías, con contador de cuántas
 * galerías la usan. No debe confundirse con `Category`, que agrupa FOTOS
 * dentro de una sola galería (Ceremonia, Recepción, etc.).
 */
export interface GalleryTag {
  id: string;
  nombre: string;
}

export interface GalleryEvent {
  id: string;
  slug: string;
  nombreEvento: string;
  /** Fecha ISO (yyyy-mm-dd) -- usar formatFechaEvento() para mostrarla. */
  fechaEvento: string;
  lugar: string;
  password: string;
  descargasHabilitadas: boolean;
  descargaPorLoteHabilitada: boolean;
  fechaExpiracion: string | null;
  estado: EstadoGaleria;
  portada: Portada;
  /** Ids de GalleryTag asociadas a esta galería (0 o más). */
  tagIds: string[];
  /** Timestamp de creación (ms) -- para ordenar "Recientes" / "Antiguas". */
  creadoEn: number;
}

export interface Category {
  id: string;
  eventId: string;
  nombre: string;
  orden: number;
}

export interface Photo {
  id: string;
  eventId: string;
  categoryId: string | null;
  seed: number;
  tono: Tono;
  aspecto: number; // ancho / alto
  tipo: TipoMedia;
  /** Data URL del archivo real subido por el estudio, si hay uno. */
  url?: string;
}

const aspectos = [0.75, 1, 1.33, 0.8, 1.5, 0.66, 1.1];
let seedGlobal = 1;

function siguienteSeed() {
  seedGlobal += 1;
  return seedGlobal;
}

function generarFotosPara(eventId: string, categorias: { id: string; tono: Tono }[], cantidadPorCategoria: number): Photo[] {
  const fotos: Photo[] = [];
  categorias.forEach((cat) => {
    for (let i = 0; i < cantidadPorCategoria; i += 1) {
      const seed = siguienteSeed();
      fotos.push({
        id: `${eventId}-${cat.id}-${i}`,
        eventId,
        categoryId: cat.id,
        seed,
        tono: cat.tono,
        aspecto: aspectos[seed % aspectos.length],
        tipo: seed % 6 === 0 ? 'video' : 'foto',
      });
    }
  });
  return fotos;
}

export const tagsSeed: GalleryTag[] = [
  { id: 'tag-bodas', nombre: 'Bodas' },
  { id: 'tag-bautizos', nombre: 'Bautizos' },
  { id: 'tag-cumpleanos', nombre: 'Cumpleaños' },
  { id: 'tag-aniversarios', nombre: 'Aniversarios' },
  { id: 'tag-sesiones', nombre: 'Sesiones familiares' },
];

export const eventosSeed: GalleryEvent[] = [
  {
    id: 'evt-1',
    slug: 'camila-y-mateo',
    nombreEvento: 'Camila & Mateo',
    fechaEvento: '2026-03-14',
    lugar: 'Hacienda Los Almendros, Valle de Bravo',
    password: 'memorias2026',
    descargasHabilitadas: true,
    descargaPorLoteHabilitada: true,
    fechaExpiracion: null,
    estado: 'publicada',
    portada: { seed: 0, tono: 'vela' },
    tagIds: ['tag-bodas'],
    creadoEn: Date.now() - 1000 * 60 * 60 * 24 * 10,
  },
  {
    id: 'evt-2',
    slug: 'ana-y-diego',
    nombreEvento: 'Ana & Diego',
    fechaEvento: '2026-11-02',
    lugar: 'Terraza Jacaranda, Ciudad de México',
    password: 'anaydiego2026',
    descargasHabilitadas: false,
    descargaPorLoteHabilitada: false,
    fechaExpiracion: null,
    estado: 'borrador',
    portada: { seed: 100, tono: 'vino' },
    tagIds: ['tag-bodas'],
    creadoEn: Date.now() - 1000 * 60 * 60 * 24 * 2,
  },
];

export const categoriasSeed: Category[] = [
  { id: 'evt-1-ceremonia', eventId: 'evt-1', nombre: 'Ceremonia', orden: 0 },
  { id: 'evt-1-recepcion', eventId: 'evt-1', nombre: 'Recepción', orden: 1 },
  { id: 'evt-1-sesion', eventId: 'evt-1', nombre: 'Sesión de fotos', orden: 2 },
  { id: 'evt-2-ceremonia', eventId: 'evt-2', nombre: 'Ceremonia', orden: 0 },
  { id: 'evt-2-fiesta', eventId: 'evt-2', nombre: 'Fiesta', orden: 1 },
];

export const fotosSeed: Photo[] = [
  ...generarFotosPara(
    'evt-1',
    [
      { id: 'evt-1-ceremonia', tono: 'vela' },
      { id: 'evt-1-recepcion', tono: 'vino' },
      { id: 'evt-1-sesion', tono: 'noche' },
    ],
    8,
  ),
  ...generarFotosPara(
    'evt-2',
    [
      { id: 'evt-2-ceremonia', tono: 'vino' },
      { id: 'evt-2-fiesta', tono: 'vela' },
    ],
    4,
  ),
];

const tonosDisponibles: Tono[] = ['vela', 'vino', 'noche'];

export function tonoAleatorio(): Tono {
  return tonosDisponibles[Math.floor(Math.random() * tonosDisponibles.length)];
}

export function nuevoSeedFoto() {
  return siguienteSeed();
}

/** Configuración general del estudio -- página "Ajustes" del panel admin. */
export interface StudioSettings {
  estudioNombre: string;
  estudioEmail: string;
  colorMarca: string;
  diasExpiracionDefault: number;
}

export const settingsSeed: StudioSettings = {
  estudioNombre: 'Memorias Films',
  estudioEmail: 'hola@memoriasfilms.com',
  colorMarca: '#5A13AD',
  diasExpiracionDefault: 90,
};
