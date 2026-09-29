import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import './AdminGalleryForm.css';
import GalleryDetailsForm, { type GalleryDetailsValue } from '../../components/admin/GalleryDetailsForm';
import MediaUploadManager, { type ArchivoEnCola } from '../../components/admin/MediaUploadManager';
import FeaturedMediaCard from '../../components/admin/FeaturedMediaCard';
import GalleryTagsCard from '../../components/admin/GalleryTagsCard';
import { useAdminData } from '../../context/AdminDataContext';
import { slugify } from '../../utils/slugify';
import { archivoADataUrl, aspectoDeImagen } from '../../utils/archivo';

const VALOR_INICIAL: GalleryDetailsValue = {
  nombreEvento: '',
  fechaEvento: '',
  lugar: '',
  slug: '',
  password: '',
  descargasHabilitadas: true,
  descargaPorLoteHabilitada: true,
  fechaExpiracion: '',
};

export default function AdminGalleryForm() {
  const navigate = useNavigate();
  const { crearGaleria, slugDisponible, actualizarGaleria, subirFotos } = useAdminData();
  const [valor, setValor] = useState(VALOR_INICIAL);
  const [slugTocadoManualmente, setSlugTocadoManualmente] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [guardando, setGuardando] = useState(false);
  const [archivos, setArchivos] = useState<ArchivoEnCola[]>([]);
  const [tagIds, setTagIds] = useState<string[]>([]);
  const [imagenDestacada, setImagenDestacada] = useState<File | null>(null);
  const [videoDestacadoHabilitado, setVideoDestacadoHabilitado] = useState(false);
  const [videoDestacado, setVideoDestacado] = useState<File | null>(null);

  const alCambiarNombre = (siguiente: GalleryDetailsValue) => {
    if (!slugTocadoManualmente) {
      setValor({ ...siguiente, slug: slugify(siguiente.nombreEvento) });
    } else {
      setValor(siguiente);
    }
  };

  const slugError = valor.slug && !slugDisponible(valor.slug) ? 'Ese slug ya está en uso por otra galería.' : null;

  const crear = async (estadoInicial: 'borrador' | 'publicada') => {
    if (slugError || !valor.slug) {
      setError('Corrige el slug antes de continuar.');
      return;
    }
    setGuardando(true);
    try {
      const nuevo = crearGaleria({
        ...valor,
        fechaExpiracion: valor.fechaExpiracion || null,
        tagIds,
        estadoInicial,
      });

      // Sube de verdad el material seleccionado: cada archivo se convierte a
      // Data URL para poder mostrarlo tal cual en la galería.
      if (archivos.length > 0) {
        const preparados = await Promise.all(
          archivos.map(async (archivo) => {
            const url = await archivoADataUrl(archivo.file);
            const aspecto = archivo.tipo === 'foto' ? await aspectoDeImagen(url) : 16 / 9;
            return { url, tipo: archivo.tipo, aspecto };
          }),
        );
        subirFotos(nuevo.id, null, preparados);
      }

      if (imagenDestacada || videoDestacado) {
        const [imagenUrl, videoUrl] = await Promise.all([
          imagenDestacada ? archivoADataUrl(imagenDestacada) : Promise.resolve(undefined),
          videoDestacado ? archivoADataUrl(videoDestacado) : Promise.resolve(undefined),
        ]);
        actualizarGaleria(nuevo.id, {
          portada: {
            ...nuevo.portada,
            esVideo: videoDestacadoHabilitado && !!videoDestacado,
            imagenUrl,
            videoUrl,
          },
        });
      }

      navigate(`/admin/galerias/${nuevo.slug}`);
    } finally {
      setGuardando(false);
    }
  };

  const alEnviar = (e: FormEvent) => {
    e.preventDefault();
    crear('publicada');
  };

  const guardarBorrador = () => {
    crear('borrador');
  };

  return (
    <form onSubmit={alEnviar} className="gform">
      <header className="gform__header">
        <div className="gform__title-col">
          <Link to="/admin" className="gform__back">
            <ArrowLeft size={14} />
            Volver a galerías
          </Link>
          <h1 className="admin__title">Nueva galería</h1>
        </div>
        <div className="gform__header-actions">
          <Link to="/admin" className="admin-btn">
            Cancelar
          </Link>
          <button type="button" className="admin-btn" onClick={guardarBorrador} disabled={guardando}>
            Guardar como borrador
          </button>
          <button type="submit" className="admin-btn admin-btn--primary" disabled={guardando}>
            {guardando ? 'Guardando…' : 'Crear galería'}
          </button>
        </div>
      </header>

      {error && <p className="admin-form__error">{error}</p>}

      <div className="gform__columns">
        <div className="gform__col-left">
          <section className="form-card">
            <h2 className="form-card__title">Detalles del evento</h2>
            <GalleryDetailsForm
              valor={valor}
              onChange={alCambiarNombre}
              slugError={slugError}
              onSlugTocado={() => setSlugTocadoManualmente(true)}
            />
          </section>

          <section className="form-card">
            <h2 className="form-card__title">Material fotográfico y video</h2>
            <p className="form-card__subtitle">JPG, PNG, WEBP, HEIC, MP4, MOV -- arrastra o selecciona los archivos</p>
            <MediaUploadManager archivos={archivos} onChange={setArchivos} />
          </section>
        </div>

        <div className="gform__col-right">
          <FeaturedMediaCard
            imagenDestacada={imagenDestacada}
            onImagenDestacada={setImagenDestacada}
            videoHabilitado={videoDestacadoHabilitado}
            onVideoHabilitadoChange={setVideoDestacadoHabilitado}
            videoDestacado={videoDestacado}
            onVideoDestacado={setVideoDestacado}
          />
          <GalleryTagsCard seleccionadas={tagIds} onChange={setTagIds} />
        </div>
      </div>
    </form>
  );
}
