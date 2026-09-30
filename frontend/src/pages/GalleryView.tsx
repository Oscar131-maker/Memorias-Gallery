import { useEffect, useMemo, useState } from 'react';
import { Navigate, useParams } from 'react-router-dom';
import { Heart, Download, Share2, ChevronDown } from 'lucide-react';
import './GalleryView.css';
import CategoryTabs, { type Tab } from '../components/CategoryTabs';
import PhotoGrid from '../components/PhotoGrid';
import Lightbox from '../components/Lightbox';
import PlaceholderPhoto from '../components/PlaceholderPhoto';
import { FavoritesProvider, useFavorites } from '../context/FavoritesContext';
import type { GalleryEvent, Photo, TipoMedia } from '../data/mockGallery';
import { galeriaDesbloqueada, obtenerPasswordGaleria } from '../hooks/useGallerySession';
import { formatFechaEvento } from '../utils/formatFecha';
import { descargarVarios } from '../utils/descargar';
import { desbloquearGaleria as desbloquearApi } from '../api/public';
import type { Category } from '../data/mockGallery';

const FAVORITAS_ID = 'favoritas';
const TODAS_ID = 'todas';

type FiltroTipo = 'todos' | TipoMedia;

interface GalleryViewInnerProps {
  evento: GalleryEvent;
  categorias: Category[];
  fotos: Photo[];
}

function GalleryViewInner({ evento, categorias, fotos }: GalleryViewInnerProps) {
  const [categoriaActiva, setCategoriaActiva] = useState(TODAS_ID);
  const [tipoActivo, setTipoActivo] = useState<FiltroTipo>('todos');
  const [soloFavoritas, setSoloFavoritas] = useState(false);
  const [fotoAbiertaId, setFotoAbiertaId] = useState<string | null>(null);
  const [descargandoTodo, setDescargandoTodo] = useState(false);
  const { esFavorita } = useFavorites();

  const fotosFiltradas = useMemo(() => {
    let lista = fotos;
    if (categoriaActiva === FAVORITAS_ID) {
      lista = lista.filter((f) => esFavorita(f.id));
    } else if (categoriaActiva !== TODAS_ID) {
      lista = lista.filter((f) => f.categoryId === categoriaActiva);
    }
    if (tipoActivo !== 'todos') lista = lista.filter((f) => f.tipo === tipoActivo);
    if (soloFavoritas) lista = lista.filter((f) => esFavorita(f.id));
    return lista;
  }, [categoriaActiva, tipoActivo, soloFavoritas, esFavorita, fotos]);

  const tabs: Tab[] = [
    { id: TODAS_ID, nombre: 'Todas', contador: fotos.length },
    ...categorias.map((c) => ({
      id: c.id,
      nombre: c.nombre,
      contador: fotos.filter((f) => f.categoryId === c.id).length,
    })),
    { id: FAVORITAS_ID, nombre: 'Favoritas', contador: fotos.filter((f) => esFavorita(f.id)).length },
  ];

  const indiceAbierto = fotoAbiertaId
    ? fotosFiltradas.findIndex((f) => f.id === fotoAbiertaId)
    : -1;

  const mensajeWhatsapp = encodeURIComponent(
    `Aquí está la galería de "${evento.nombreEvento}": mira tus fotos en gallery.memoriasfilms.com/${evento.slug}`,
  );

  const descargarTodo = () => {
    const descargables = fotosFiltradas.filter((f) => f.url);
    if (descargables.length === 0 || descargandoTodo) return;
    setDescargandoTodo(true);
    descargarVarios(
      descargables.map((f, i) => ({ url: f.url as string, nombreBase: `${evento.slug}-${i + 1}` })),
      (completados, total) => {
        if (completados === total) setDescargandoTodo(false);
      },
    );
  };

  const compartir = () => {
    if (navigator.share) {
      navigator.share({ title: evento.nombreEvento, url: `https://gallery.memoriasfilms.com/${evento.slug}` }).catch(() => {});
    } else {
      window.open(`https://wa.me/?text=${mensajeWhatsapp}`, '_blank', 'noreferrer');
    }
  };

  return (
    <div className="gallery">
      <a href="#galeria-contenido" className="skip-link">
        Saltar al contenido
      </a>

      <section className="gallery-hero">
        {evento.portada.esVideo && evento.portada.videoUrl ? (
          <video
            src={evento.portada.videoUrl}
            className="gallery-hero__bg"
            autoPlay
            muted
            loop
            playsInline
          />
        ) : evento.portada.esVideo ? (
          <div className="gallery-hero__video-fallback" aria-hidden="true" />
        ) : evento.portada.imagenUrl ? (
          <img src={evento.portada.imagenUrl} alt="" className="gallery-hero__bg" />
        ) : (
          <PlaceholderPhoto seed={evento.portada.seed} tono={evento.portada.tono} className="gallery-hero__bg" />
        )}
        <div className="gallery-hero__vignette" />
        <div className="gallery-hero__content">
          <span className="eyebrow">Memorias · Galería privada</span>
          <h1 className="gallery-hero__title">{evento.nombreEvento}</h1>
          <p className="gallery-hero__meta">{formatFechaEvento(evento.fechaEvento)} · {evento.lugar}</p>
          <a href="#galeria-contenido" className="gallery-hero__cta">
            Ver galería
            <ChevronDown size={16} />
          </a>
        </div>
      </section>

      <header className="gallery-topbar" id="galeria-contenido">
        <h2 className="gallery-topbar__title">{evento.nombreEvento}</h2>
        <div className="gallery-topbar__right">
          <div className="gallery-topbar__type-filter" role="tablist" aria-label="Filtrar por tipo">
            {(['todos', 'foto', 'video'] as FiltroTipo[]).map((t) => (
              <button
                key={t}
                type="button"
                className={`gallery-topbar__type-tab ${tipoActivo === t ? 'is-active' : ''}`}
                onClick={() => setTipoActivo(t)}
              >
                {t === 'todos' ? 'Todos' : t === 'foto' ? 'Fotos' : 'Videos'}
              </button>
            ))}
          </div>
          <button
            type="button"
            className={`gallery-topbar__icon-btn ${soloFavoritas ? 'is-active' : ''}`}
            aria-pressed={soloFavoritas}
            aria-label="Mostrar solo favoritas"
            onClick={() => setSoloFavoritas((v) => !v)}
          >
            <Heart size={16} fill={soloFavoritas ? 'currentColor' : 'none'} />
          </button>
          {evento.descargaPorLoteHabilitada && (
            <button
              type="button"
              className="gallery-topbar__download-all"
              onClick={descargarTodo}
              disabled={descargandoTodo || fotosFiltradas.every((f) => !f.url)}
            >
              <Download size={15} />
              {descargandoTodo ? 'Descargando…' : 'Descargar todo'}
            </button>
          )}
          <button type="button" className="gallery-topbar__icon-btn" aria-label="Compartir galería" onClick={compartir}>
            <Share2 size={16} />
          </button>
        </div>
      </header>

      <div className="gallery__toolbar">
        <CategoryTabs tabs={tabs} activo={categoriaActiva} onChange={setCategoriaActiva} />
      </div>

      <div id={`panel-${categoriaActiva}`} role="tabpanel" aria-labelledby={`tab-${categoriaActiva}`}>
        <PhotoGrid fotos={fotosFiltradas} onAbrir={setFotoAbiertaId} descargasHabilitadas={evento.descargasHabilitadas} />
      </div>

      <footer className="gallery__footer">
        <p>Hecho con cariño por Memorias Films</p>
      </footer>

      {indiceAbierto >= 0 && (
        <Lightbox
          fotos={fotosFiltradas}
          indiceInicial={indiceAbierto}
          descargasHabilitadas={evento.descargasHabilitadas}
          onCerrar={() => setFotoAbiertaId(null)}
        />
      )}
    </div>
  );
}

export default function GalleryView() {
  const { slug } = useParams();
  const [data, setData] = useState<{ evento: GalleryEvent; categorias: Category[]; fotos: Photo[] } | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!slug || !galeriaDesbloqueada(slug)) return;
    const password = obtenerPasswordGaleria(slug);
    if (!password) return;
    let cancelado = false;
    desbloquearApi(slug, password)
      .then((res) => {
        if (!cancelado) setData(res);
      })
      .catch((err) => {
        if (!cancelado) setError(err instanceof Error ? err.message : 'Error');
      });
    return () => { cancelado = true; };
  }, [slug]);

  if (!slug || !galeriaDesbloqueada(slug)) {
    return <Navigate to={`/${slug}`} replace />;
  }

  if (error || !data) {
    return (
      <div className="landing landing--missing" style={{ padding: 'var(--space-6)' }}>
        <p className="eyebrow">Cargando galería…</p>
      </div>
    );
  }

  return (
    <FavoritesProvider>
      <GalleryViewInner evento={data.evento} categorias={data.categorias} fotos={data.fotos} />
    </FavoritesProvider>
  );
}
