import { useEffect, useState } from 'react';
import { Heart, Download, Share2, X, ChevronLeft, ChevronRight, Play } from 'lucide-react';
import './Lightbox.css';
import type { Photo } from '../data/mockGallery';
import PlaceholderPhoto from './PlaceholderPhoto';
import { useFavorites } from '../context/FavoritesContext';
import { descargarArchivo } from '../utils/descargar';

interface LightboxProps {
  fotos: Photo[];
  indiceInicial: number;
  descargasHabilitadas: boolean;
  onCerrar: () => void;
}

export default function Lightbox({ fotos, indiceInicial, descargasHabilitadas, onCerrar }: LightboxProps) {
  const [indice, setIndice] = useState(indiceInicial);
  const [avisoDescarga, setAvisoDescarga] = useState(false);
  const { esFavorita, alternarFavorita } = useFavorites();
  const foto = fotos[indice];

  useEffect(() => {
    const alPresionar = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCerrar();
      if (e.key === 'ArrowRight') setIndice((i) => Math.min(i + 1, fotos.length - 1));
      if (e.key === 'ArrowLeft') setIndice((i) => Math.max(i - 1, 0));
    };
    window.addEventListener('keydown', alPresionar);
    return () => window.removeEventListener('keydown', alPresionar);
  }, [fotos.length, onCerrar]);

  useEffect(() => {
    if (!avisoDescarga) return;
    const t = setTimeout(() => setAvisoDescarga(false), 2400);
    return () => clearTimeout(t);
  }, [avisoDescarga]);

  const descargar = () => {
    if (!descargasHabilitadas || !foto.url) return;
    descargarArchivo(foto.url, `foto-${foto.id}`);
    setAvisoDescarga(true);
  };

  const compartir = () => {
    if (navigator.share) {
      navigator.share({ title: 'Memorias' }).catch(() => {});
    }
  };

  return (
    <div className="lightbox" role="dialog" aria-modal="true" aria-label={`Foto ${indice + 1} de ${fotos.length}`}>
      <div className="lightbox__backdrop" onClick={onCerrar} />

      <div className="lightbox__body">
        <header className="lightbox__header">
          <span className="lightbox__counter">
            {String(indice + 1).padStart(2, '0')} / {String(fotos.length).padStart(2, '0')}
          </span>
          <div className="lightbox__header-actions">
            <button
              type="button"
              className={`lightbox__icon-btn ${esFavorita(foto.id) ? 'is-active' : ''}`}
              onClick={() => alternarFavorita(foto.id)}
              aria-pressed={esFavorita(foto.id)}
              aria-label={esFavorita(foto.id) ? 'Quitar de favoritas' : 'Marcar como favorita'}
            >
              <Heart size={16} fill={esFavorita(foto.id) ? 'currentColor' : 'none'} />
            </button>
            <button
              type="button"
              className="lightbox__icon-btn"
              onClick={descargar}
              disabled={!descargasHabilitadas || !foto.url}
              aria-label="Descargar este archivo"
              title={!foto.url ? 'No hay archivo real para descargar' : descargasHabilitadas ? 'Descargar' : 'Descargas deshabilitadas para esta galería'}
            >
              <Download size={16} />
            </button>
            <button type="button" className="lightbox__icon-btn" onClick={compartir} aria-label="Compartir este archivo">
              <Share2 size={16} />
            </button>
            <button type="button" className="lightbox__icon-btn" onClick={onCerrar} aria-label="Cerrar visor">
              <X size={16} />
            </button>
          </div>
        </header>

        <div className="lightbox__stage">
          <button
            type="button"
            className="lightbox__nav lightbox__nav--prev"
            onClick={() => setIndice((i) => Math.max(i - 1, 0))}
            disabled={indice === 0}
            aria-label="Foto anterior"
          >
            <ChevronLeft size={22} />
          </button>

          <div className="lightbox__image-frame">
            {foto.url ? (
              foto.tipo === 'video' ? (
                <video src={foto.url} className="lightbox__image" controls />
              ) : (
                <img src={foto.url} alt="" className="lightbox__image" />
              )
            ) : (
              <PlaceholderPhoto seed={foto.seed} tono={foto.tono} className="lightbox__image" />
            )}
            {foto.tipo === 'video' && !foto.url && (
              <span className="lightbox__play" aria-hidden="true">
                <Play size={40} fill="currentColor" />
              </span>
            )}
          </div>

          <button
            type="button"
            className="lightbox__nav lightbox__nav--next"
            onClick={() => setIndice((i) => Math.min(i + 1, fotos.length - 1))}
            disabled={indice === fotos.length - 1}
            aria-label="Foto siguiente"
          >
            <ChevronRight size={22} />
          </button>
        </div>

        {avisoDescarga && (
          <p className="lightbox__toast" role="status">
            Preparando descarga…
          </p>
        )}

        <div className="filmstrip">
          <div className="filmstrip__track">
            {fotos.map((f, i) => (
              <button
                key={f.id}
                type="button"
                className={`filmstrip__frame ${i === indice ? 'is-active' : ''}`}
                onClick={() => setIndice(i)}
                aria-label={`Ir a foto ${i + 1}`}
                aria-current={i === indice}
              >
                {f.url ? (
                  f.tipo === 'video' ? (
                    <video src={f.url} className="filmstrip__media" muted />
                  ) : (
                    <img src={f.url} alt="" className="filmstrip__media" />
                  )
                ) : (
                  <PlaceholderPhoto seed={f.seed} tono={f.tono} />
                )}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
