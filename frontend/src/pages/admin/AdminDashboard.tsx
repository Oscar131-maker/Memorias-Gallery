import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import './AdminDashboard.css';
import PlaceholderPhoto from '../../components/PlaceholderPhoto';
import { useAdminData } from '../../context/AdminDataContext';
import { formatFechaEvento } from '../../utils/formatFecha';

const ETIQUETAS_ESTADO: Record<string, string> = {
  borrador: 'Borrador',
  publicada: 'Publicada',
  archivada: 'Archivada',
};

export default function AdminDashboard() {
  const { eventos, getFotosDeEvento } = useAdminData();
  const [busqueda, setBusqueda] = useState('');

  const eventosFiltrados = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    if (!q) return eventos;
    return eventos.filter(
      (e) => e.nombreEvento.toLowerCase().includes(q) || e.slug.toLowerCase().includes(q),
    );
  }, [busqueda, eventos]);

  return (
    <div>
      <div className="admin__header-row">
        <div>
          <span className="eyebrow">Memorias · Admin</span>
          <h1 className="admin__title">Galerías</h1>
        </div>
        <Link to="/admin/galerias/nueva" className="admin-btn admin-btn--primary">
          + Nueva galería
        </Link>
      </div>

      <label className="visually-hidden" htmlFor="busqueda-galerias">
        Buscar galerías por nombre o slug
      </label>
      <input
        id="busqueda-galerias"
        type="search"
        className="admin-search"
        placeholder="Buscar por nombre o slug…"
        value={busqueda}
        onChange={(e) => setBusqueda(e.target.value)}
      />

      <div className="gallery-list">
        {eventosFiltrados.map((evento) => {
          const cantidadFotos = getFotosDeEvento(evento.id).length;
          const publicada = evento.estado === 'publicada';
          return (
            <div key={evento.id} className="gallery-list__row">
              <Link
                to={`/admin/galerias/${evento.slug}`}
                className="gallery-list__main"
                aria-label={`Editar galería ${evento.nombreEvento}, estado ${ETIQUETAS_ESTADO[evento.estado]}`}
              >
                <div className="gallery-list__cover">
                  <PlaceholderPhoto seed={evento.portada.seed} tono={evento.portada.tono} />
                </div>
                <div className="gallery-list__info">
                  <p className="gallery-list__name">{evento.nombreEvento}</p>
                  <p className="gallery-list__meta">
                    {formatFechaEvento(evento.fechaEvento)} · /{evento.slug} · {cantidadFotos} fotos
                  </p>
                </div>
              </Link>
              <span className={`status-badge status-badge--${evento.estado}`}>
                {ETIQUETAS_ESTADO[evento.estado]}
              </span>
              {publicada ? (
                <a
                  href={`/${evento.slug}`}
                  target="_blank"
                  rel="noreferrer"
                  className="gallery-list__view"
                  aria-label={`Abrir la galería pública de ${evento.nombreEvento} en una pestaña nueva`}
                >
                  Ver ↗
                </a>
              ) : (
                <span className="gallery-list__view gallery-list__view--disabled" aria-hidden="true">
                  Ver ↗
                </span>
              )}
            </div>
          );
        })}

        {eventosFiltrados.length === 0 && (
          <p className="gallery-list__empty">No hay galerías que coincidan con tu búsqueda.</p>
        )}
      </div>
    </div>
  );
}
