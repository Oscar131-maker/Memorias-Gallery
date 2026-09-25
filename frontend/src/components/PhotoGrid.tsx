import './PhotoGrid.css';
import type { Photo } from '../data/mockGallery';
import PlaceholderPhoto from './PlaceholderPhoto';
import { useFavorites } from '../context/FavoritesContext';

interface PhotoGridProps {
  fotos: Photo[];
  onAbrir: (id: string) => void;
}

export default function PhotoGrid({ fotos, onAbrir }: PhotoGridProps) {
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
            <PlaceholderPhoto seed={foto.seed} tono={foto.tono} className="photo-grid__image" />
          </button>
          <button
            type="button"
            className={`photo-grid__favorite ${esFavorita(foto.id) ? 'is-active' : ''}`}
            onClick={() => alternarFavorita(foto.id)}
            aria-pressed={esFavorita(foto.id)}
            aria-label={esFavorita(foto.id) ? 'Quitar de favoritas' : 'Marcar como favorita'}
          >
            ♥
          </button>
        </figure>
      ))}
    </div>
  );
}
