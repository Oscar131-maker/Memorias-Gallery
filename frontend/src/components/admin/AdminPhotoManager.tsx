import { useId, useRef, useState, type DragEvent } from 'react';
import './AdminPhotoManager.css';
import PlaceholderPhoto from '../PlaceholderPhoto';
import { useAdminData } from '../../context/AdminDataContext';
import type { Category, Photo } from '../../data/mockGallery';

interface AdminPhotoManagerProps {
  eventId: string;
  categorias: Category[];
  fotos: Photo[];
}

export default function AdminPhotoManager({ eventId, categorias, fotos }: AdminPhotoManagerProps) {
  const { simularSubidaFotos, asignarCategoriaFoto, eliminarFoto } = useAdminData();
  const [archivos, setArchivos] = useState<File[]>([]);
  const [categoriaDestino, setCategoriaDestino] = useState<string>('');
  const [arrastrando, setArrastrando] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const inputId = useId();

  // Nota de implementación: en producción, cada archivo se sube directo al
  // object storage vía una presigned URL (nunca a través del backend), y el
  // procesamiento de thumbnail/medium/EXIF corre de forma asíncrona. Aquí
  // solo simulamos el resultado: una foto placeholder por cada archivo.

  const agregarArchivos = (lista: FileList | null) => {
    if (!lista) return;
    const imagenes = Array.from(lista).filter((f) => f.type.startsWith('image/'));
    setArchivos((prev) => [...prev, ...imagenes]);
  };

  const alSoltar = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setArrastrando(false);
    agregarArchivos(e.dataTransfer.files);
  };

  const confirmarSubida = () => {
    if (archivos.length === 0) return;
    simularSubidaFotos(eventId, categoriaDestino || null, archivos.length);
    setArchivos([]);
  };

  return (
    <div>
      <div
        className={`dropzone ${arrastrando ? 'is-dragging' : ''}`}
        onDragOver={(e) => {
          e.preventDefault();
          setArrastrando(true);
        }}
        onDragLeave={() => setArrastrando(false)}
        onDrop={alSoltar}
      >
        <p className="dropzone__title">Arrastra fotos aquí</p>
        <p className="dropzone__hint">o selecciona los archivos desde tu computadora</p>
        <label htmlFor={inputId} className="admin-btn">
          Elegir archivos
        </label>
        <input
          ref={inputRef}
          id={inputId}
          type="file"
          accept="image/*"
          multiple
          className="dropzone__input"
          onChange={(e) => agregarArchivos(e.target.files)}
        />
      </div>

      {archivos.length > 0 && (
        <div className="dropzone__pending" role="status">
          <p className="admin-form__hint">
            {archivos.length} archivo{archivos.length === 1 ? '' : 's'} listo{archivos.length === 1 ? '' : 's'} para subir.
          </p>
          <label className="dropzone__category">
            <span className="eyebrow">Asignar a categoría</span>
            <select value={categoriaDestino} onChange={(e) => setCategoriaDestino(e.target.value)}>
              <option value="">Sin categoría</option>
              {categorias.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nombre}
                </option>
              ))}
            </select>
          </label>
          <div className="dropzone__actions">
            <button type="button" className="admin-btn admin-btn--primary" onClick={confirmarSubida}>
              Subir {archivos.length} foto{archivos.length === 1 ? '' : 's'}
            </button>
            <button type="button" className="admin-btn" onClick={() => setArchivos([])}>
              Cancelar
            </button>
          </div>
        </div>
      )}

      <h2 className="admin-photos__heading">
        {fotos.length} foto{fotos.length === 1 ? '' : 's'} en esta galería
      </h2>

      {fotos.length === 0 ? (
        <p className="admin-form__hint">Todavía no hay fotos. Sube el primer lote para empezar.</p>
      ) : (
        <ul className="admin-photos__grid">
          {fotos.map((foto) => (
            <li key={foto.id} className="admin-photo-tile">
              <div className="admin-photo-tile__image">
                <PlaceholderPhoto seed={foto.seed} tono={foto.tono} />
              </div>
              <label className="admin-photo-tile__select-label">
                <span className="visually-hidden">Categoría de esta foto</span>
                <select
                  value={foto.categoryId ?? ''}
                  onChange={(e) => asignarCategoriaFoto(foto.id, e.target.value || null)}
                >
                  <option value="">Sin categoría</option>
                  {categorias.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.nombre}
                    </option>
                  ))}
                </select>
              </label>
              <button
                type="button"
                className="admin-photo-tile__delete"
                onClick={() => eliminarFoto(foto.id)}
                aria-label={`Eliminar foto ${foto.id}`}
              >
                Eliminar
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
