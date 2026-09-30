import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import './AdminGalleryForm.css';
import GalleryDetailsForm, { type GalleryDetailsValue } from '../../components/admin/GalleryDetailsForm';
import MediaUploadManager, { type ArchivoEnCola } from '../../components/admin/MediaUploadManager';
import FeaturedMediaCard from '../../components/admin/FeaturedMediaCard';
import GalleryTagsCard from '../../components/admin/GalleryTagsCard';
import { useAdminData } from '../../context/AdminDataContext';
import { slugify } from '../../utils/slugify';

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
  const { crearGaleria, slugDisponible, subirFotos, subirCover } = useAdminData();
  const [valor, setValor] = useState(VALOR_INICIAL);
  const [slugTocadoManualmente, setSlugTocadoManualmente] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [guardando, setGuardando] = useState(false);
  const [slugError, setSlugError] = useState<string | null>(null);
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

  useEffect(() => {
    let cancelado = false;
    const chequear = async () => {
      setSlugError(null);
      if (!valor.slug) return;
      const disponible = await slugDisponible(valor.slug);
      if (!cancelado) {
        setSlugError(disponible ? null : 'Ese slug ya está en uso por otra galería.');
      }
    };
    chequear();
    return () => { cancelado = true; };
  }, [valor.slug, slugDisponible]);

  const crear = async (estadoInicial: 'borrador' | 'publicada') => {
    if (slugError || !valor.slug) {
      setError('Corrige el slug antes de continuar.');
      return;
    }
    setGuardando(true);
    try {
      const nuevo = await crearGaleria({
        ...valor,
        fechaExpiracion: valor.fechaExpiracion || null,
        tagIds,
        estadoInicial,
      });

      if (archivos.length > 0) {
        await subirFotos(nuevo.id, null, archivos.map((a) => a.file));
      }

      if (videoDestacadoHabilitado && videoDestacado) {
        await subirCover(nuevo.id, videoDestacado);
      } else if (imagenDestacada) {
        await subirCover(nuevo.id, imagenDestacada);
      }

      navigate(`/admin/galerias/${nuevo.slug}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo crear la galería.');
    } finally {
      setGuardando(false);
    }
  };

  const publicar = async () => {
    await crear('publicada');
  };

  const guardarBorrador = async () => {
    await crear('borrador');
  };

  return (
    <div className="gform">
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
          <button type="button" className="admin-btn admin-btn--primary" onClick={publicar} disabled={guardando}>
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
    </div>
  );
}
