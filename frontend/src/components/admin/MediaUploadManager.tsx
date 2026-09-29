import { useId, useRef, useState, type DragEvent } from 'react';
import { UploadCloud, Image as ImageIcon, Video as VideoIcon, X, RotateCw, Pencil } from 'lucide-react';
import './MediaUploadManager.css';
import type { TipoMedia } from '../../data/mockGallery';

export interface ArchivoEnCola {
  id: string;
  file: File;
  url: string;
  tipo: TipoMedia;
  nombre: string;
}

interface MediaUploadManagerProps {
  archivos: ArchivoEnCola[];
  onChange: (archivos: ArchivoEnCola[]) => void;
}

function tipoDeArchivo(file: File): TipoMedia {
  return file.type.startsWith('video/') ? 'video' : 'foto';
}

export default function MediaUploadManager({ archivos, onChange }: MediaUploadManagerProps) {
  const [arrastrando, setArrastrando] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const reemplazoRef = useRef<HTMLInputElement>(null);
  const idAReemplazar = useRef<string | null>(null);
  const inputId = useId();

  const agregarArchivos = (lista: FileList | null) => {
    if (!lista) return;
    const nuevos: ArchivoEnCola[] = Array.from(lista)
      .filter((f) => f.type.startsWith('image/') || f.type.startsWith('video/'))
      .map((file) => ({
        id: `arch-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        file,
        url: URL.createObjectURL(file),
        tipo: tipoDeArchivo(file),
        nombre: file.name,
      }));
    onChange([...archivos, ...nuevos]);
  };

  const alSoltar = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setArrastrando(false);
    agregarArchivos(e.dataTransfer.files);
  };

  const quitar = (id: string) => {
    onChange(archivos.filter((a) => a.id !== id));
  };

  const mover = (id: string, direccion: -1 | 1) => {
    const idx = archivos.findIndex((a) => a.id === id);
    const destino = idx + direccion;
    if (idx < 0 || destino < 0 || destino >= archivos.length) return;
    const copia = [...archivos];
    [copia[idx], copia[destino]] = [copia[destino], copia[idx]];
    onChange(copia);
  };

  const pedirReemplazo = (id: string) => {
    idAReemplazar.current = id;
    reemplazoRef.current?.click();
  };

  const alReemplazar = (fileList: FileList | null) => {
    const file = fileList?.[0];
    const id = idAReemplazar.current;
    if (!file || !id) return;
    onChange(
      archivos.map((a) =>
        a.id === id
          ? { ...a, file, url: URL.createObjectURL(file), tipo: tipoDeArchivo(file), nombre: file.name }
          : a,
      ),
    );
    idAReemplazar.current = null;
  };

  const renombrar = (id: string) => {
    const actual = archivos.find((a) => a.id === id);
    if (!actual) return;
    const nuevoNombre = window.prompt('Nuevo nombre para este archivo', actual.nombre);
    if (!nuevoNombre) return;
    onChange(archivos.map((a) => (a.id === id ? { ...a, nombre: nuevoNombre } : a)));
  };

  return (
    <div>
      <div
        className={`upload-dropzone ${arrastrando ? 'is-dragging' : ''}`}
        onDragOver={(e) => {
          e.preventDefault();
          setArrastrando(true);
        }}
        onDragLeave={() => setArrastrando(false)}
        onDrop={alSoltar}
      >
        <span className="upload-dropzone__icon">
          <UploadCloud size={22} />
        </span>
        <p className="upload-dropzone__title">Arrastra tus fotos y videos aquí</p>
        <p className="upload-dropzone__hint">JPG, PNG, WEBP, HEIC, MP4, MOV, AVI</p>
        <label htmlFor={inputId} className="admin-btn admin-btn--primary">
          Elegir archivos
        </label>
        <input
          ref={inputRef}
          id={inputId}
          type="file"
          accept="image/*,video/*"
          multiple
          className="upload-dropzone__input"
          onChange={(e) => agregarArchivos(e.target.files)}
        />
      </div>

      <input
        ref={reemplazoRef}
        type="file"
        accept="image/*,video/*"
        className="upload-dropzone__input"
        onChange={(e) => alReemplazar(e.target.files)}
      />

      {archivos.length > 0 && (
        <>
          <div className="upload-manage-head">
            <p className="form-card__subtitle">
              {archivos.length} archivo{archivos.length === 1 ? '' : 's'} listo{archivos.length === 1 ? '' : 's'} -- usa las flechas para reordenar
            </p>
            <button type="button" className="upload-clear-all" onClick={() => onChange([])}>
              Quitar todos
            </button>
          </div>

          <ul className="upload-grid">
            {archivos.map((archivo, idx) => (
              <li key={archivo.id} className="upload-tile">
                <div className="upload-tile__media">
                  {archivo.tipo === 'foto' ? (
                    <img src={archivo.url} alt={archivo.nombre} />
                  ) : (
                    <video src={archivo.url} muted />
                  )}
                  <div className="upload-tile__overlay">
                    <div className="upload-tile__top">
                      <span className="upload-tile__badge">
                        {archivo.tipo === 'foto' ? <ImageIcon size={11} /> : <VideoIcon size={11} />}
                        {archivo.tipo === 'foto' ? 'Foto' : 'Video'}
                      </span>
                      <button type="button" className="upload-tile__remove" onClick={() => quitar(archivo.id)} aria-label="Quitar archivo">
                        <X size={13} />
                      </button>
                    </div>
                    <div className="upload-tile__bottom">
                      <button type="button" onClick={() => mover(archivo.id, -1)} disabled={idx === 0} aria-label="Mover antes">
                        ↑
                      </button>
                      <button
                        type="button"
                        onClick={() => mover(archivo.id, 1)}
                        disabled={idx === archivos.length - 1}
                        aria-label="Mover después"
                      >
                        ↓
                      </button>
                      <button type="button" onClick={() => pedirReemplazo(archivo.id)} aria-label="Volver a subir">
                        <RotateCw size={12} />
                      </button>
                      <button type="button" onClick={() => renombrar(archivo.id)} aria-label="Editar nombre">
                        <Pencil size={12} />
                      </button>
                    </div>
                  </div>
                </div>
                <p className="upload-tile__name">{archivo.nombre}</p>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
