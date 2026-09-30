import './PhotoGrid.css';
import { Heart, Download, Share2, Play } from 'lucide-react';
import type { Photo } from '../data/mockGallery';
import PlaceholderPhoto from './PlaceholderPhoto';
import { useFavorites } from '../context/FavoritesContext';
import { descargarArchivo } from '../utils/descargar';

interface PhotoGridProps {
  fotos: Photo[];
  onAbrir: (id: string) => void;
  descargasHabilitadas?: boolean;
}

export default function PhotoGrid({ fotos, onAbrir, descargasHabilitadas = true }: PhotoGridProps) {
  const { esFavorita, alternarFavorita } = useFavorites();

  if (fotos.length === 0) {
    return (
      <div className="photo-grid__empty">
        <p className="eyebrow">Sin fotos aquí todavía</p>
        <p>Esta categoría no tiene fotos marcadas como favoritas por ahora.</p>
      </div>
    );
  }

  return (
    <div className="photo-grid">
      {fotos.map((foto) => (
        <figure
          key={foto.id}
          className="photo-grid__tile"
          style={{ aspectRatio: foto.aspecto }}
        >
          <button type="button" className="photo-grid__open" onClick={() => onAbrir(foto.id)}>
            {foto.url ? (
              foto.tipo === 'video' ? (
                <video src={foto.url} className="photo-grid__image" muted />
              ) : (
                <img src={foto.url} alt="" className="photo-grid__image" />
              )
            ) : (
              <PlaceholderPhoto seed={foto.seed} tono={foto.tono} className="photo-grid__image" />
            )}
            {foto.tipo === 'video' && (
              <span className="photo-grid__play" aria-hidden="true">
                <Play size={20} fill="currentColor" />
              </span>
            )}
          </button>

          <div className="photo-grid__overlay" onClick={() => onAbrir(foto.id)}>
            <div className="photo-grid__overlay-top">
              <button
                type="button"
                className={`photo-grid__icon-btn ${esFavorita(foto.id) ? 'is-active' : ''}`}
                onClick={(e) => { e.stopPropagation(); alternarFavorita(foto.id); }}
                aria-pressed={esFavorita(foto.id)}
                aria-label={esFavorita(foto.id) ? 'Quitar de favoritas' : 'Marcar como favorita'}
              >
                <Heart size={14} fill={esFavorita(foto.id) ? 'currentColor' : 'none'} />
              </button>
            </div>
            <div className="photo-grid__overlay-bottom">
              <button
                type="button"
                className="photo-grid__icon-btn"
                aria-label="Descargar este archivo"
                disabled={!descargasHabilitadas || !foto.url}
                title={!foto.url ? 'No hay archivo real para descargar' : undefined}
                onClick={(e) => { e.stopPropagation(); if (foto.url) descargarArchivo(foto.url, `foto-${foto.id}`); }}
              >
                <Download size={14} />
              </button>
              <button type="button" className="photo-grid__icon-btn" aria-label="Compartir este archivo">
                <Share2 size={14} />
              </button>
            </div>
          </div>
        </figure>
      ))}
    </div>
  );
}
