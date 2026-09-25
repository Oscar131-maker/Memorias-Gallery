import { useMemo, useState } from 'react';
import { Navigate, useParams } from 'react-router-dom';
import './GalleryView.css';
import CategoryTabs, { type Tab } from '../components/CategoryTabs';
import PhotoGrid from '../components/PhotoGrid';
import Lightbox from '../components/Lightbox';
import { FavoritesProvider, useFavorites } from '../context/FavoritesContext';
import { useAdminData } from '../context/AdminDataContext';
import type { GalleryEvent, Photo } from '../data/mockGallery';
import { galeriaDesbloqueada } from '../hooks/useGallerySession';
import { formatFechaEvento } from '../utils/formatFecha';

const FAVORITAS_ID = 'favoritas';
const TODAS_ID = 'todas';

interface GalleryViewInnerProps {
  evento: GalleryEvent;
  categorias: { id: string; nombre: string }[];
  fotos: Photo[];
}

function GalleryViewInner({ evento, categorias, fotos }: GalleryViewInnerProps) {
  const [categoriaActiva, setCategoriaActiva] = useState(TODAS_ID);
  const [fotoAbiertaId, setFotoAbiertaId] = useState<string | null>(null);
  const { esFavorita } = useFavorites();

  const fotosFiltradas = useMemo(() => {
    if (categoriaActiva === TODAS_ID) return fotos;
    if (categoriaActiva === FAVORITAS_ID) return fotos.filter((f) => esFavorita(f.id));
    return fotos.filter((f) => f.categoryId === categoriaActiva);
  }, [categoriaActiva, esFavorita, fotos]);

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

  return (
    <div className="gallery">
      <a href="#galeria-contenido" className="skip-link">
        Saltar al contenido
      </a>
      <header className="gallery__header">
        <div className="gallery__heading">
          <span className="eyebrow">Memorias · Galería privada</span>
          <h1>{evento.nombreEvento}</h1>
          <p className="gallery__meta">{formatFechaEvento(evento.fechaEvento)}</p>
        </div>
        <div className="gallery__header-actions">
          <a
            className="gallery__share"
            href={`https://wa.me/?text=${mensajeWhatsapp}`}
            target="_blank"
            rel="noreferrer"
          >
            Compartir por WhatsApp
          </a>
        </div>
      </header>

      <div className="gallery__toolbar" id="galeria-contenido">
        <CategoryTabs tabs={tabs} activo={categoriaActiva} onChange={setCategoriaActiva} />
        {evento.descargaPorLoteHabilitada && (
          <button type="button" className="gallery__download-all">
            Descargar todo
          </button>
        )}
      </div>

      <div id={`panel-${categoriaActiva}`} role="tabpanel" aria-labelledby={`tab-${categoriaActiva}`}>
        <PhotoGrid fotos={fotosFiltradas} onAbrir={setFotoAbiertaId} />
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
  const { getEventoBySlug, getCategoriasDeEvento, getFotosDeEvento } = useAdminData();

  const evento = slug ? getEventoBySlug(slug) : undefined;

  if (!evento || evento.estado !== 'publicada') {
    return <Navigate to={`/${slug}`} replace />;
  }

  if (!galeriaDesbloqueada(evento.slug)) {
    return <Navigate to={`/${evento.slug}`} replace />;
  }

  const categorias = getCategoriasDeEvento(evento.id);
  const fotos = getFotosDeEvento(evento.id);

  return (
    <FavoritesProvider>
      <GalleryViewInner evento={evento} categorias={categorias} fotos={fotos} />
    </FavoritesProvider>
  );
}
