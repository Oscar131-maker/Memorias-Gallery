import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import {
  categoriasSeed,
  eventosSeed,
  fotosSeed,
  nuevoSeedFoto,
  tonoAleatorio,
  type Category,
  type EstadoGaleria,
  type GalleryEvent,
  type Photo,
} from '../data/mockGallery';
import { cargarEstadoPersistido, guardarEstadoPersistido, suscribirseACambiosExternos } from '../data/persistence';

// Fuente de verdad en memoria para el prototipo. En producción, cada una de
// estas funciones es una llamada a la API de FastAPI (con sus propias
// validaciones server-side: unicidad de slug, hash de contraseña, etc.)

export interface NuevaGaleriaInput {
  nombreEvento: string;
  fechaEvento: string;
  lugar: string;
  slug: string;
  password: string;
  descargasHabilitadas: boolean;
  descargaPorLoteHabilitada: boolean;
  fechaExpiracion: string | null;
}

interface AdminDataContextValue {
  eventos: GalleryEvent[];
  categorias: Category[];
  fotos: Photo[];
  getEventoBySlug: (slug: string) => GalleryEvent | undefined;
  getCategoriasDeEvento: (eventId: string) => Category[];
  getFotosDeEvento: (eventId: string) => Photo[];
  slugDisponible: (slug: string, ignorarId?: string) => boolean;
  crearGaleria: (input: NuevaGaleriaInput) => GalleryEvent;
  actualizarGaleria: (id: string, cambios: Partial<GalleryEvent>) => void;
  cambiarEstado: (id: string, estado: EstadoGaleria) => void;
  agregarCategoria: (eventId: string, nombre: string) => void;
  renombrarCategoria: (categoryId: string, nombre: string) => void;
  eliminarCategoria: (categoryId: string) => void;
  moverCategoria: (categoryId: string, direccion: -1 | 1) => void;
  simularSubidaFotos: (eventId: string, categoryId: string | null, cantidad: number) => void;
  asignarCategoriaFoto: (fotoId: string, categoryId: string | null) => void;
  eliminarFoto: (fotoId: string) => void;
}

const AdminDataContext = createContext<AdminDataContextValue | null>(null);

export function AdminDataProvider({ children }: { children: ReactNode }) {
  const persistido = useRef(cargarEstadoPersistido()).current;
  const [eventos, setEventos] = useState<GalleryEvent[]>(persistido?.eventos ?? eventosSeed);
  const [categorias, setCategorias] = useState<Category[]>(persistido?.categorias ?? categoriasSeed);
  const [fotos, setFotos] = useState<Photo[]>(persistido?.fotos ?? fotosSeed);

  // Simula la base de datos: cualquier cambio se guarda de inmediato para
  // que otra pestaña (p. ej. el enlace público abierto en una nueva) vea el
  // mismo estado en su próxima carga.
  useEffect(() => {
    guardarEstadoPersistido({ eventos, categorias, fotos });
  }, [eventos, categorias, fotos]);

  // Si el equipo tiene el admin abierto en dos pestañas, refleja los cambios
  // hechos en la otra sin necesidad de recargar.
  useEffect(
    () =>
      suscribirseACambiosExternos((estado) => {
        setEventos(estado.eventos);
        setCategorias(estado.categorias);
        setFotos(estado.fotos);
      }),
    [],
  );

  const slugDisponible = (slug: string, ignorarId?: string) =>
    !eventos.some((e) => e.slug === slug && e.id !== ignorarId);

  const crearGaleria = (input: NuevaGaleriaInput): GalleryEvent => {
    const nuevo: GalleryEvent = {
      id: `evt-${Date.now()}`,
      slug: input.slug,
      nombreEvento: input.nombreEvento,
      fechaEvento: input.fechaEvento,
      lugar: input.lugar,
      password: input.password,
      descargasHabilitadas: input.descargasHabilitadas,
      descargaPorLoteHabilitada: input.descargaPorLoteHabilitada,
      fechaExpiracion: input.fechaExpiracion,
      estado: 'borrador',
      portada: { seed: nuevoSeedFoto(), tono: tonoAleatorio() },
    };
    setEventos((prev) => [...prev, nuevo]);
    return nuevo;
  };

  const actualizarGaleria = (id: string, cambios: Partial<GalleryEvent>) => {
    setEventos((prev) => prev.map((e) => (e.id === id ? { ...e, ...cambios } : e)));
  };

  const cambiarEstado = (id: string, estado: EstadoGaleria) => {
    setEventos((prev) => prev.map((e) => (e.id === id ? { ...e, estado } : e)));
  };

  const agregarCategoria = (eventId: string, nombre: string) => {
    setCategorias((prev) => {
      const orden = prev.filter((c) => c.eventId === eventId).length;
      return [...prev, { id: `cat-${Date.now()}`, eventId, nombre, orden }];
    });
  };

  const renombrarCategoria = (categoryId: string, nombre: string) => {
    setCategorias((prev) => prev.map((c) => (c.id === categoryId ? { ...c, nombre } : c)));
  };

  const eliminarCategoria = (categoryId: string) => {
    setCategorias((prev) => prev.filter((c) => c.id !== categoryId));
    // Las fotos de esta categoría quedan "sin categoría", nunca se eliminan.
    setFotos((prev) => prev.map((f) => (f.categoryId === categoryId ? { ...f, categoryId: null } : f)));
  };

  const moverCategoria = (categoryId: string, direccion: -1 | 1) => {
    setCategorias((prev) => {
      const categoria = prev.find((c) => c.id === categoryId);
      if (!categoria) return prev;
      const hermanas = prev.filter((c) => c.eventId === categoria.eventId).sort((a, b) => a.orden - b.orden);
      const idx = hermanas.findIndex((c) => c.id === categoryId);
      const idxDestino = idx + direccion;
      if (idxDestino < 0 || idxDestino >= hermanas.length) return prev;
      const ordenTemp = hermanas[idx].orden;
      hermanas[idx].orden = hermanas[idxDestino].orden;
      hermanas[idxDestino].orden = ordenTemp;
      return prev.map((c) => {
        if (c.id === hermanas[idx].id) return { ...c, orden: hermanas[idx].orden };
        if (c.id === hermanas[idxDestino].id) return { ...c, orden: hermanas[idxDestino].orden };
        return c;
      });
    });
  };

  const simularSubidaFotos = (eventId: string, categoryId: string | null, cantidad: number) => {
    const nuevas: Photo[] = Array.from({ length: cantidad }).map(() => {
      const seed = nuevoSeedFoto();
      return {
        id: `foto-${seed}-${Date.now()}`,
        eventId,
        categoryId,
        seed,
        tono: tonoAleatorio(),
        aspecto: [0.75, 1, 1.33, 0.8, 1.5][seed % 5],
      };
    });
    setFotos((prev) => [...prev, ...nuevas]);
  };

  const asignarCategoriaFoto = (fotoId: string, categoryId: string | null) => {
    setFotos((prev) => prev.map((f) => (f.id === fotoId ? { ...f, categoryId } : f)));
  };

  const eliminarFoto = (fotoId: string) => {
    setFotos((prev) => prev.filter((f) => f.id !== fotoId));
  };

  const value = useMemo<AdminDataContextValue>(
    () => ({
      eventos,
      categorias,
      fotos,
      getEventoBySlug: (slug) => eventos.find((e) => e.slug === slug),
      getCategoriasDeEvento: (eventId) =>
        categorias.filter((c) => c.eventId === eventId).sort((a, b) => a.orden - b.orden),
      getFotosDeEvento: (eventId) => fotos.filter((f) => f.eventId === eventId),
      slugDisponible,
      crearGaleria,
      actualizarGaleria,
      cambiarEstado,
      agregarCategoria,
      renombrarCategoria,
      eliminarCategoria,
      moverCategoria,
      simularSubidaFotos,
      asignarCategoriaFoto,
      eliminarFoto,
    }),
    [eventos, categorias, fotos],
  );

  return <AdminDataContext.Provider value={value}>{children}</AdminDataContext.Provider>;
}

export function useAdminData() {
  const ctx = useContext(AdminDataContext);
  if (!ctx) throw new Error('useAdminData debe usarse dentro de AdminDataProvider');
  return ctx;
}
