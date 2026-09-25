// Datos de muestra para el prototipo de diseño. En producción esto vendrá
// del backend (FastAPI) y las fotos serán URLs firmadas al object storage.
// AdminDataContext usa estos arrays como estado inicial en memoria.

export type Tono = 'vela' | 'vino' | 'noche';
export type EstadoGaleria = 'borrador' | 'publicada' | 'archivada';

export interface Portada {
  seed: number;
  tono: Tono;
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
      });
    }
  });
  return fotos;
}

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
