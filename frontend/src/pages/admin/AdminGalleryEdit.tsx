import { useEffect, useRef, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import './AdminGalleryForm.css';
import AdminCategoryManager from '../../components/admin/AdminCategoryManager';
import AdminPhotoManager from '../../components/admin/AdminPhotoManager';
import GalleryDetailsForm, { type GalleryDetailsValue } from '../../components/admin/GalleryDetailsForm';
import GalleryLinkBox from '../../components/admin/GalleryLinkBox';
import FeaturedMediaCard from '../../components/admin/FeaturedMediaCard';
import GalleryTagsCard from '../../components/admin/GalleryTagsCard';
import { useAdminData } from '../../context/AdminDataContext';
import type { EstadoGaleria, GalleryEvent } from '../../data/mockGallery';

const ETIQUETAS_ESTADO: Record<EstadoGaleria, string> = {
  borrador: 'Borrador',
  publicada: 'Publicada',
  archivada: 'Archivada',
};

function construirValorFormulario(evento: GalleryEvent): GalleryDetailsValue {
  return {
    nombreEvento: evento.nombreEvento,
    fechaEvento: evento.fechaEvento,
    lugar: evento.lugar,
    slug: evento.slug,
    password: evento.password,
    descargasHabilitadas: evento.descargasHabilitadas,
    descargaPorLoteHabilitada: evento.descargaPorLoteHabilitada,
    fechaExpiracion: evento.fechaExpiracion ?? '',
  };
}

export default function AdminGalleryEdit() {
  const { slug } = useParams();
  const {
    getEventoBySlug,
    getCategoriasDeEvento,
    getFotosDeEvento,
    actualizarGaleria,
    cambiarEstado,
    recargarGaleria,
    subirCover,
    slugDisponible,
  } = useAdminData();

  const evento = slug ? getEventoBySlug(slug) : undefined;

  const [valor, setValor] = useState<GalleryDetailsValue | null>(null);
  const [tagIds, setTagIds] = useState<string[]>([]);
  const [imagenDestacada, setImagenDestacada] = useState<File | null>(null);
  const [videoDestacadoHabilitado, setVideoDestacadoHabilitado] = useState(false);
  const [videoDestacado, setVideoDestacado] = useState<File | null>(null);
  const [guardando, setGuardando] = useState(false);
  const [guardadoOk, setGuardadoOk] = useState(false);
  const [slugError, setSlugError] = useState<string | null>(null);
  const idSincronizado = useRef<string | undefined>(evento?.id);

  useEffect(() => {
    if (!guardadoOk) return;
    const t = setTimeout(() => setGuardadoOk(false), 2800);
    return () => clearTimeout(t);
  }, [guardadoOk]);

  useEffect(() => {
    if (!evento) return;
    if (evento.id !== idSincronizado.current) {
      idSincronizado.current = evento.id;
      setValor(construirValorFormulario(evento));
      setTagIds(evento.tagIds);
      setVideoDestacadoHabilitado(!!evento.portada.esVideo);
      setImagenDestacada(null);
      setVideoDestacado(null);
      void recargarGaleria(evento.id);
    }
  }, [evento, recargarGaleria]);

  useEffect(() => {
    if (!valor) return;
    let cancelado = false;
    const chequear = async () => {
      setSlugError(null);
      if (!valor.slug || !evento) return;
      if (valor.slug === evento.slug) return;
      const disponible = await slugDisponible(valor.slug, evento.id);
      if (!cancelado) {
        setSlugError(disponible ? null : 'Ese slug ya está en uso por otra galería.');
      }
    };
    void chequear();
    return () => { cancelado = true; };
  }, [valor?.slug, evento, slugDisponible]);

  if (!evento || !valor) {
    return <Navigate to="/admin" replace />;
  }

  const categorias = getCategoriasDeEvento(evento.id);
  const fotos = getFotosDeEvento(evento.id);

  const guardarCambios = async () => {
    if (slugError) return;
    setGuardando(true);
    try {
      if (videoDestacadoHabilitado && videoDestacado) {
        await subirCover(evento.id, videoDestacado);
      } else if (imagenDestacada) {
        await subirCover(evento.id, imagenDestacada);
      }

      await actualizarGaleria(evento.id, {
        nombreEvento: valor.nombreEvento,
        fechaEvento: valor.fechaEvento,
        lugar: valor.lugar,
        slug: valor.slug,
        password: valor.password,
        descargasHabilitadas: valor.descargasHabilitadas,
        descargaPorLoteHabilitada: valor.descargaPorLoteHabilitada,
        fechaExpiracion: valor.fechaExpiracion || null,
        tagIds,
        portada: { ...evento.portada, esVideo: videoDestacadoHabilitado },
      });
      setImagenDestacada(null);
      setVideoDestacado(null);
      setGuardadoOk(true);
      await recargarGaleria(evento.id);
    } finally {
      setGuardando(false);
    }
  };

  return (
    <div className="gform">
      <header className="gform__header">
        <div className="gform__title-col">
          <Link to="/admin" className="gform__back">
            <ArrowLeft size={14} />
            Volver a galerías
          </Link>
          <span className={`status-badge status-badge--${evento.estado}`}>{ETIQUETAS_ESTADO[evento.estado]}</span>
          <h1 className="admin__title">{evento.nombreEvento}</h1>
        </div>
        <div className="gform__header-actions">
          {evento.estado !== 'publicada' && (
            <button type="button" className="admin-btn" onClick={() => cambiarEstado(evento.id, 'publicada')}>
              Publicar
            </button>
          )}
          {evento.estado === 'publicada' && (
            <button type="button" className="admin-btn" onClick={() => cambiarEstado(evento.id, 'borrador')}>
              Despublicar
            </button>
          )}
          {evento.estado !== 'archivada' && (
            <button type="button" className="admin-btn admin-btn--danger" onClick={() => cambiarEstado(evento.id, 'archivada')}>
              Archivar
            </button>
          )}
          <button
            type="button"
            className="admin-btn admin-btn--primary"
            onClick={guardarCambios}
            disabled={guardando || !!slugError}
          >
            {guardando ? 'Guardando…' : 'Guardar cambios'}
          </button>
        </div>
      </header>

      {guardadoOk && (
        <p className="admin-form__success" role="status">
          Cambios guardados ✓
        </p>
      )}

      <GalleryLinkBox slug={evento.slug} publicada={evento.estado === 'publicada'} />

      <div className="gform__columns" style={{ marginTop: 'var(--space-3)' }}>
        <div className="gform__col-left">
          <section className="form-card">
            <h2 className="form-card__title">Detalles del evento</h2>
            <GalleryDetailsForm valor={valor} onChange={setValor} slugError={slugError} />
          </section>

          <section className="form-card">
            <h2 className="form-card__title">Material fotográfico y video</h2>
            <p className="form-card__subtitle">JPG, PNG, WEBP, HEIC, MP4, MOV -- arrastra o selecciona los archivos</p>
            <AdminPhotoManager eventId={evento.id} categorias={categorias} fotos={fotos} />
          </section>

          <section className="form-card">
            <h2 className="form-card__title">Categorías de la galería</h2>
            <p className="form-card__subtitle">Secciones internas para organizar las fotos (Ceremonia, Recepción…).</p>
            <AdminCategoryManager eventId={evento.id} categorias={categorias} />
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
            imagenUrlInicial={evento.portada.imagenUrl}
            videoUrlInicial={evento.portada.videoUrl}
          />
          <GalleryTagsCard seleccionadas={tagIds} onChange={setTagIds} />
        </div>
      </div>
    </div>
  );
}
