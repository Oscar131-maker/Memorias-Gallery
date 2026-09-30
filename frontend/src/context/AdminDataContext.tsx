import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import {
  eventosSeed,
  categoriasSeed,
  fotosSeed,
  tagsSeed,
  settingsSeed,
  type Category,
  type EstadoGaleria,
  type GalleryEvent,
  type GalleryTag,
  type Photo,
  type StudioSettings,
} from '../data/mockGallery';
import * as adminApi from '../api/admin';
import { isAuthenticated } from '../api/client';

// El contexto de administración ahora habla con el backend FastAPI. Si no hay
// sesión autenticada, caemos en los datos de muestra para que el login y la
// demo sigan funcionando sin error.

export interface NuevaGaleriaInput {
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
}

interface AdminDataContextValue {
  eventos: GalleryEvent[];
  categorias: Category[];
  fotos: Photo[];
  tags: GalleryTag[];
  settings: StudioSettings;
  cargando: boolean;
  getEventoBySlug: (slug: string) => GalleryEvent | undefined;
  getCategoriasDeEvento: (eventId: string) => Category[];
  getFotosDeEvento: (eventId: string) => Photo[];
  slugDisponible: (slug: string, ignorarId?: string) => Promise<boolean>;
  crearGaleria: (input: NuevaGaleriaInput) => Promise<GalleryEvent>;
  actualizarGaleria: (id: string, cambios: Partial<GalleryEvent>) => Promise<void>;
  cambiarEstado: (id: string, estado: EstadoGaleria) => Promise<void>;
  eliminarGaleria: (id: string) => Promise<void>;
  eliminarGalerias: (ids: string[]) => Promise<void>;
  agregarCategoria: (eventId: string, nombre: string) => Promise<void>;
  renombrarCategoria: (categoryId: string, nombre: string) => Promise<void>;
  eliminarCategoria: (categoryId: string) => Promise<void>;
  moverCategoria: (categoryId: string, direccion: -1 | 1) => Promise<void>;
  subirFotos: (eventId: string, categoryId: string | null, archivos: File[]) => Promise<void>;
  asignarCategoriaFoto: (fotoId: string, categoryId: string | null) => Promise<void>;
  eliminarFoto: (fotoId: string) => Promise<void>;
  agregarTag: (nombre: string) => Promise<GalleryTag>;
  eliminarTag: (tagId: string) => Promise<void>;
  contarGaleriasPorTag: (tagId: string) => Promise<number>;
  actualizarSettings: (cambios: Partial<StudioSettings>) => Promise<void>;
  recargar: () => Promise<void>;
  recargarGaleria: (eventId: string) => Promise<void>;
  subirCover: (eventId: string, file: File) => Promise<void>;
}

const AdminDataContext = createContext<AdminDataContextValue | null>(null);

export function AdminDataProvider({ children }: { children: ReactNode }) {
  const [eventos, setEventos] = useState<GalleryEvent[]>(eventosSeed);
  const [categorias, setCategorias] = useState<Category[]>(categoriasSeed);
  const [fotos, setFotos] = useState<Photo[]>(fotosSeed);
  const [tags, setTags] = useState<GalleryTag[]>(tagsSeed);
  const [settings, setSettings] = useState<StudioSettings>(settingsSeed);
  const [cargando, setCargando] = useState(false);

  const autenticado = isAuthenticated();

  const recargar = async () => {
    if (!autenticado) return;
    setCargando(true);
    try {
      const [evs, tgs, stt] = await Promise.all([
        adminApi.listarGalerias(),
        adminApi.listarTags(),
        adminApi.obtenerSettings().catch(() => settingsSeed),
      ]);
      setEventos(evs);
      setTags(tgs);
      setSettings(stt);
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    if (autenticado) recargar();
  }, [autenticado]);

  const slugDisponible = async (slug: string, ignorarId?: string) => {
    if (!autenticado) return true;
    try {
      const lista = await adminApi.listarGalerias();
      return !lista.some((e) => e.slug === slug && e.id !== ignorarId);
    } catch {
      return true;
    }
  };

  const crearGaleria = async (input: NuevaGaleriaInput): Promise<GalleryEvent> => {
    const nuevo = await adminApi.crearGaleria(input);
    await recargar();
    return nuevo;
  };

  const actualizarGaleria = async (id: string, cambios: Partial<GalleryEvent>) => {
    await adminApi.actualizarGaleria(id, cambios);
    await recargar();
  };

  const cambiarEstado = async (id: string, estado: EstadoGaleria) => {
    await adminApi.cambiarEstadoGaleria(id, estado);
    await recargar();
  };

  const eliminarGaleria = async (id: string) => {
    await adminApi.eliminarGaleria(id);
    await recargar();
  };

  const eliminarGalerias = async (ids: string[]) => {
    await adminApi.eliminarGalerias(ids);
    await recargar();
  };

  const agregarCategoria = async (eventId: string, nombre: string) => {
    await adminApi.agregarCategoria(eventId, nombre);
    await recargar();
  };

  const renombrarCategoria = async (categoryId: string, nombre: string) => {
    const cat = categorias.find((c) => c.id === categoryId);
    if (!cat) return;
    await adminApi.renombrarCategoria(cat.eventId, categoryId, nombre);
    await recargar();
  };

  const eliminarCategoria = async (categoryId: string) => {
    const cat = categorias.find((c) => c.id === categoryId);
    if (!cat) return;
    await adminApi.eliminarCategoria(cat.eventId, categoryId);
    await recargar();
  };

  const moverCategoria = async (categoryId: string, direccion: -1 | 1) => {
    const cat = categorias.find((c) => c.id === categoryId);
    if (!cat) return;
    await adminApi.moverCategoria(cat.eventId, categoryId, direccion);
    await recargar();
  };

  const subirFotos = async (eventId: string, categoryId: string | null, archivos: File[]) => {
    if (archivos.length === 0) return;
    await adminApi.subirFotos(eventId, categoryId, archivos);
    await recargar();
  };

  const subirCover = async (eventId: string, file: File) => {
    await adminApi.subirCover(eventId, file);
    await recargar();
  };

  const asignarCategoriaFoto = async (fotoId: string, categoryId: string | null) => {
    await adminApi.asignarCategoriaFoto(fotoId, categoryId);
    await recargar();
  };

  const eliminarFoto = async (fotoId: string) => {
    await adminApi.eliminarFoto(fotoId);
    await recargar();
  };

  const agregarTag = async (nombre: string): Promise<GalleryTag> => {
    const tag = await adminApi.agregarTag(nombre);
    await recargar();
    return tag;
  };

  const eliminarTag = async (tagId: string) => {
    await adminApi.eliminarTag(tagId);
    await recargar();
  };

  const contarGaleriasPorTag = async (tagId: string): Promise<number> => {
    try {
      return await adminApi.contarGaleriasPorTag(tagId);
    } catch {
      return 0;
    }
  };

  const actualizarSettings = async (cambios: Partial<StudioSettings>) => {
    await adminApi.actualizarSettings(cambios);
    await recargar();
  };

  const recargarGaleria = async (eventId: string) => {
    if (!autenticado) return;
    const { evento, categorias: cats, fotos: imgs } = await adminApi.obtenerDetalleGaleria(eventId);
    setEventos((prev) => prev.map((e) => (e.id === eventId ? evento : e)));
    setCategorias((prev) => [...prev.filter((c) => c.eventId !== eventId), ...cats]);
    setFotos((prev) => [...prev.filter((f) => f.eventId !== eventId), ...imgs]);
  };

  const getEventoBySlug = (slug: string) => eventos.find((e) => e.slug === slug);
  const getCategoriasDeEvento = (eventId: string) =>
    categorias.filter((c) => c.eventId === eventId).sort((a, b) => a.orden - b.orden);
  const getFotosDeEvento = (eventId: string) => fotos.filter((f) => f.eventId === eventId);

  const value = useMemo<AdminDataContextValue>(
    () => ({
      eventos,
      categorias,
      fotos,
      tags,
      settings,
      cargando,
      getEventoBySlug,
      getCategoriasDeEvento,
      getFotosDeEvento,
      slugDisponible,
      crearGaleria,
      actualizarGaleria,
      cambiarEstado,
      eliminarGaleria,
      eliminarGalerias,
      agregarCategoria,
      renombrarCategoria,
      eliminarCategoria,
      moverCategoria,
      subirFotos,
      asignarCategoriaFoto,
      eliminarFoto,
      agregarTag,
      eliminarTag,
      contarGaleriasPorTag,
      actualizarSettings,
      recargar,
      recargarGaleria,
      subirCover,
    }),
    [eventos, categorias, fotos, tags, settings, cargando],
  );

  return <AdminDataContext.Provider value={value}>{children}</AdminDataContext.Provider>;
}

export function useAdminData() {
  const ctx = useContext(AdminDataContext);
  if (!ctx) throw new Error('useAdminData debe usarse dentro de AdminDataProvider');
  return ctx;
}
