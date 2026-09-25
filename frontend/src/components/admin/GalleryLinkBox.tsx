import { useState } from 'react';
import './GalleryLinkBox.css';

interface GalleryLinkBoxProps {
  slug: string;
  publicada: boolean;
}

// Dominio de cara al cliente final (ver spec: gallery.memoriasfilms.com es el
// único punto de entrada visible). En este prototipo el enlace real abre la
// ruta pública dentro de la misma app.
const DOMINIO_PUBLICO = 'gallery.memoriasfilms.com';

export default function GalleryLinkBox({ slug, publicada }: GalleryLinkBoxProps) {
  const [copiado, setCopiado] = useState(false);
  const urlMostrada = `${DOMINIO_PUBLICO}/${slug}`;

  const copiarEnlace = async () => {
    try {
      await navigator.clipboard.writeText(`https://${urlMostrada}`);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2000);
    } catch {
      setCopiado(false);
    }
  };

  return (
    <div className="gallery-link-box">
      <div>
        <p className="eyebrow">Enlace de la galería</p>
        <p className="gallery-link-box__url">{urlMostrada}</p>
        {!publicada && (
          <p className="gallery-link-box__hint">
            Este enlace todavía no está activo -- publica la galería para que el cliente pueda entrar.
          </p>
        )}
      </div>
      <div className="gallery-link-box__actions">
        <button type="button" className="admin-btn" onClick={copiarEnlace}>
          {copiado ? 'Enlace copiado ✓' : 'Copiar enlace'}
        </button>
        {publicada ? (
          <a className="admin-btn" href={`/${slug}`} target="_blank" rel="noreferrer">
            Abrir galería ↗
          </a>
        ) : (
          <span className="admin-btn" aria-disabled="true">
            Abrir galería ↗
          </span>
        )}
      </div>
    </div>
  );
}
