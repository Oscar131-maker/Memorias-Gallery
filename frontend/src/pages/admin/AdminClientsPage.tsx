import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Calendar, MapPin, ExternalLink } from 'lucide-react';
import './AdminClientsPage.css';
import { useAdminData } from '../../context/AdminDataContext';
import { formatFechaEvento } from '../../utils/formatFecha';
import type { EstadoGaleria } from '../../data/mockGallery';

const ETIQUETAS_ESTADO: Record<EstadoGaleria, string> = {
  borrador: 'Borrador',
  publicada: 'Publicada',
  archivada: 'Archivada',
};

export default function AdminClientsPage() {
  const { eventos, getFotosDeEvento } = useAdminData();
  const [busqueda, setBusqueda] = useState('');

  // No hay una entidad "cliente" separada todavía -- cada galería representa
  // a un cliente (una pareja, una familia, una empresa). Este directorio
  // agrupa esa información en una sola vista de referencia rápida.
  const clientes = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    return [...eventos]
      .filter((e) => !q || e.nombreEvento.toLowerCase().includes(q) || e.lugar.toLowerCase().includes(q))
      .sort((a, b) => b.creadoEn - a.creadoEn);
  }, [busqueda, eventos]);

  return (
    <div>
      <div className="dash-topbar">
        <div>
          <span className="eyebrow">Panel de administración</span>
          <h1 className="admin__title">Clientes</h1>
        </div>
      </div>

      <div className="dash-search clients-page__search">
        <Search size={16} />
        <label className="visually-hidden" htmlFor="busqueda-clientes">
          Buscar clientes por nombre de evento o lugar
        </label>
        <input
          id="busqueda-clientes"
          type="search"
          placeholder="Buscar por evento o lugar…"
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
        />
      </div>

      {clientes.length === 0 ? (
        <p className="gallery-list__empty">No hay clientes que coincidan con tu búsqueda.</p>
      ) : (
        <div className="clients-page__table form-card">
          <div className="clients-page__row clients-page__row--head">
            <span>Cliente / evento</span>
            <span>Fecha</span>
            <span>Lugar</span>
            <span>Archivos</span>
            <span>Estado</span>
            <span />
          </div>
          {clientes.map((evento) => (
            <div key={evento.id} className="clients-page__row">
              <span className="clients-page__name">{evento.nombreEvento}</span>
              <span className="clients-page__meta">
                <Calendar size={13} />
                {formatFechaEvento(evento.fechaEvento)}
              </span>
              <span className="clients-page__meta">
                <MapPin size={13} />
                {evento.lugar || '—'}
              </span>
              <span className="clients-page__meta">{getFotosDeEvento(evento.id).length}</span>
              <span className={`status-badge status-badge--${evento.estado}`}>{ETIQUETAS_ESTADO[evento.estado]}</span>
              <Link to={`/admin/galerias/${evento.slug}`} className="clients-page__link">
                Ver galería
                <ExternalLink size={13} />
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
