import { useId, useRef } from 'react';
import { ImagePlus, Video } from 'lucide-react';
import './FeaturedMediaCard.css';

interface FeaturedMediaCardProps {
  imagenDestacada: File | null;
  onImagenDestacada: (file: File | null) => void;
  videoHabilitado: boolean;
  onVideoHabilitadoChange: (habilitado: boolean) => void;
  videoDestacado: File | null;
  onVideoDestacado: (file: File | null) => void;
  /** Imagen/video ya guardados (modo edición) -- se muestran hasta que se elige un archivo nuevo. */
  imagenUrlInicial?: string;
  videoUrlInicial?: string;
}

export default function FeaturedMediaCard({
  imagenDestacada,
  onImagenDestacada,
  videoHabilitado,
  onVideoHabilitadoChange,
  videoDestacado,
  onVideoDestacado,
  imagenUrlInicial,
  videoUrlInicial,
}: FeaturedMediaCardProps) {
  const imagenInputId = useId();
  const videoInputRef = useRef<HTMLInputElement>(null);

  const urlImagen = imagenDestacada ? URL.createObjectURL(imagenDestacada) : imagenUrlInicial ?? null;
  const urlVideo = videoDestacado ? URL.createObjectURL(videoDestacado) : videoUrlInicial ?? null;
  const nombreImagen = imagenDestacada?.name ?? (imagenUrlInicial ? 'Imagen actual' : '');
  const nombreVideo = videoDestacado?.name ?? (videoUrlInicial ? 'Video actual' : '');

  return (
    <section className="form-card">
      <h2 className="form-card__title">Imagen y video destacados</h2>
      <p className="form-card__subtitle">Se muestran en el hero de la galería pública.</p>

      <div className="featured-field">
        <label className="eyebrow" htmlFor={imagenInputId}>
          Imagen destacada
        </label>
        <div className="featured-box">
          {urlImagen ? (
            <>
              <img src={urlImagen} alt="Imagen destacada" />
              <div className="featured-box__overlay">
                <span className="featured-box__filename">{nombreImagen}</span>
                <label htmlFor={imagenInputId} className="admin-btn">
                  Cambiar
                </label>
              </div>
            </>
          ) : (
            <label htmlFor={imagenInputId} className="featured-box__empty">
              <ImagePlus size={20} />
              <span>Subir imagen destacada</span>
            </label>
          )}
        </div>
        <input
          id={imagenInputId}
          type="file"
          accept="image/*"
          className="upload-dropzone__input"
          onChange={(e) => onImagenDestacada(e.target.files?.[0] ?? null)}
        />
      </div>

      <label className="admin-toggle featured-toggle">
        <div>
          <p className="admin-toggle__label">Destacar un video de fondo</p>
          <p className="admin-toggle__hint">El video reemplaza a la imagen destacada en el hero.</p>
        </div>
        <input
          type="checkbox"
          checked={videoHabilitado}
          onChange={(e) => {
            onVideoHabilitadoChange(e.target.checked);
            if (!e.target.checked) onVideoDestacado(null);
          }}
        />
      </label>

      {videoHabilitado && (
        <div className="featured-field">
          <span className="eyebrow">Video de fondo</span>
          <div className="featured-box">
            {urlVideo ? (
              <>
                <video src={urlVideo} muted loop autoPlay />
                <div className="featured-box__overlay">
                  <span className="featured-box__filename">{nombreVideo}</span>
                  <button type="button" className="admin-btn" onClick={() => videoInputRef.current?.click()}>
                    Cambiar
                  </button>
                </div>
              </>
            ) : (
              <button type="button" className="featured-box__empty" onClick={() => videoInputRef.current?.click()}>
                <Video size={20} />
                <span>Subir video de fondo</span>
              </button>
            )}
          </div>
          <input
            ref={videoInputRef}
            type="file"
            accept="video/*"
            className="upload-dropzone__input"
            onChange={(e) => onVideoDestacado(e.target.files?.[0] ?? null)}
          />
        </div>
      )}
    </section>
  );
}
