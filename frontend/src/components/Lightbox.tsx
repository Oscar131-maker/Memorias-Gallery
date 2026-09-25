import { useEffect, useState } from 'react';
import './Lightbox.css';
import type { Photo } from '../data/mockGallery';
import PlaceholderPhoto from './PlaceholderPhoto';
import { useFavorites } from '../context/FavoritesContext';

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

  return (
    <div className="lightbox" role="dialog" aria-modal="true" aria-label={`Foto ${indice + 1} de ${fotos.length}`}>
      <div className="lightbox__backdrop" onClick={onCerrar} />

      <div className="lightbox__body">
        <header className="lightbox__header">
          <span className="lightbox__counter">
            {String(indice + 1).padStart(2, '0')} / {String(fotos.length).padStart(2, '0')}
          </span>
          <button type="button" className="lightbox__close" onClick={onCerrar} aria-label="Cerrar visor">
            Cerrar ✕
          </button>
        </header>

        <div className="lightbox__stage">
          <button
            type="button"
            className="lightbox__nav lightbox__nav--prev"
            onClick={() => setIndice((i) => Math.max(i - 1, 0))}
            disabled={indice === 0}
            aria-label="Foto anterior"
          >
            ‹
          </button>

          <PlaceholderPhoto seed={foto.seed} tono={foto.tono} className="lightbox__image" />

          <button
            type="button"
            className="lightbox__nav lightbox__nav--next"
            onClick={() => setIndice((i) => Math.min(i + 1, fotos.length - 1))}
            disabled={indice === fotos.length - 1}
            aria-label="Foto siguiente"
          >
            ›
          </button>
        </div>

        <div className="lightbox__actions">
          <button
            type="button"
            className={`lightbox__favorite ${esFavorita(foto.id) ? 'is-active' : ''}`}
            onClick={() => alternarFavorita(foto.id)}
            aria-pressed={esFavorita(foto.id)}
          >
            ♥ {esFavorita(foto.id) ? 'En favoritas' : 'Marcar favorita'}
          </button>

          {descargasHabilitadas ? (
            <button type="button" className="lightbox__download" onClick={() => setAvisoDescarga(true)}>
              Descargar esta foto
            </button>
          ) : (
            <span className="lightbox__download-off">Descargas deshabilitadas para esta galería</span>
          )}
          {avisoDescarga && <span className="lightbox__toast">Preparando descarga…</span>}
        </div>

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
                <PlaceholderPhoto seed={f.seed} tono={f.tono} />
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
