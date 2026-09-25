import { useEffect, useRef, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import AdminCategoryManager from '../../components/admin/AdminCategoryManager';
import AdminPhotoManager from '../../components/admin/AdminPhotoManager';
import GalleryDetailsForm, { type GalleryDetailsValue } from '../../components/admin/GalleryDetailsForm';
import GalleryLinkBox from '../../components/admin/GalleryLinkBox';
import { useAdminData } from '../../context/AdminDataContext';
import type { EstadoGaleria, GalleryEvent } from '../../data/mockGallery';

type TabId = 'detalles' | 'fotos' | 'categorias';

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
  const { getEventoBySlug, getCategoriasDeEvento, getFotosDeEvento, actualizarGaleria, cambiarEstado, slugDisponible } =
    useAdminData();
  const [tab, setTab] = useState<TabId>('detalles');

  const evento = slug ? getEventoBySlug(slug) : undefined;

  // Se calcula de forma síncrona en el primer render (evita el parpadeo de
  // "valor nulo -> redirige" mientras un efecto lo llena después de montar).
  const [valor, setValor] = useState<GalleryDetailsValue | null>(() =>
    evento ? construirValorFormulario(evento) : null,
  );
  const idSincronizado = useRef(evento?.id);

  useEffect(() => {
    // El componente de ruta no se remonta al cambiar de :slug -- solo
    // reconstruimos el formulario cuando de verdad cambiamos de galería.
    if (evento && evento.id !== idSincronizado.current) {
      idSincronizado.current = evento.id;
      setValor(construirValorFormulario(evento));
    }
  }, [evento]);

  if (!evento || !valor) {
    return <Navigate to="/admin" replace />;
  }

  const categorias = getCategoriasDeEvento(evento.id);
  const fotos = getFotosDeEvento(evento.id);

  const slugError =
    valor.slug !== evento.slug && !slugDisponible(valor.slug, evento.id)
      ? 'Ese slug ya está en uso por otra galería.'
      : null;

  const guardarDetalles = () => {
    if (slugError) return;
    actualizarGaleria(evento.id, {
      nombreEvento: valor.nombreEvento,
      fechaEvento: valor.fechaEvento,
      lugar: valor.lugar,
      slug: valor.slug,
      password: valor.password,
      descargasHabilitadas: valor.descargasHabilitadas,
      descargaPorLoteHabilitada: valor.descargaPorLoteHabilitada,
      fechaExpiracion: valor.fechaExpiracion || null,
    });
  };

  return (
    <div>
      <nav className="admin-breadcrumbs" aria-label="Ruta de navegación">
        <Link to="/admin">Galerías</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{evento.nombreEvento}</span>
      </nav>

      <div className="admin__header-row">
        <div>
          <span className={`status-badge status-badge--${evento.estado}`}>{ETIQUETAS_ESTADO[evento.estado]}</span>
          <h1 className="admin__title">{evento.nombreEvento}</h1>
        </div>
        <div style={{ display: 'flex', gap: 'var(--space-1)' }}>
          {evento.estado !== 'publicada' && (
            <button type="button" className="admin-btn admin-btn--primary" onClick={() => cambiarEstado(evento.id, 'publicada')}>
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
        </div>
      </div>

      <GalleryLinkBox slug={evento.slug} publicada={evento.estado === 'publicada'} />

      <div className="admin-tabs" role="tablist" aria-label="Secciones de la galería">
        <button
          type="button"
          role="tab"
          id="tab-detalles"
          aria-selected={tab === 'detalles'}
          aria-controls="panel-detalles"
          tabIndex={tab === 'detalles' ? 0 : -1}
          className={tab === 'detalles' ? 'is-active' : ''}
          onClick={() => setTab('detalles')}
        >
          Detalles
        </button>
        <button
          type="button"
          role="tab"
          id="tab-fotos"
          aria-selected={tab === 'fotos'}
          aria-controls="panel-fotos"
          tabIndex={tab === 'fotos' ? 0 : -1}
          className={tab === 'fotos' ? 'is-active' : ''}
          onClick={() => setTab('fotos')}
        >
          Fotos ({fotos.length})
        </button>
        <button
          type="button"
          role="tab"
          id="tab-categorias"
          aria-selected={tab === 'categorias'}
          aria-controls="panel-categorias"
          tabIndex={tab === 'categorias' ? 0 : -1}
          className={tab === 'categorias' ? 'is-active' : ''}
          onClick={() => setTab('categorias')}
        >
          Categorías ({categorias.length})
        </button>
      </div>

      {tab === 'detalles' && (
        <div id="panel-detalles" role="tabpanel" aria-labelledby="tab-detalles">
          <GalleryDetailsForm valor={valor} onChange={setValor} slugError={slugError} />
          <button
            type="button"
            className="admin-btn admin-btn--primary"
            style={{ marginTop: 'var(--space-2)' }}
            onClick={guardarDetalles}
            disabled={!!slugError}
          >
            Guardar cambios
          </button>
        </div>
      )}

      {tab === 'fotos' && (
        <div id="panel-fotos" role="tabpanel" aria-labelledby="tab-fotos">
          <AdminPhotoManager eventId={evento.id} categorias={categorias} fotos={fotos} />
        </div>
      )}

      {tab === 'categorias' && (
        <div id="panel-categorias" role="tabpanel" aria-labelledby="tab-categorias">
          <AdminCategoryManager eventId={evento.id} categorias={categorias} />
        </div>
      )}
    </div>
  );
}
