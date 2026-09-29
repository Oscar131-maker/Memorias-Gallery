import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, ChevronDown, Plus, Calendar, MapPin, Eye, Trash2, Images } from 'lucide-react';
import './AdminDashboard.css';
import PlaceholderPhoto from '../../components/PlaceholderPhoto';
import { useAdminData } from '../../context/AdminDataContext';
import { formatFechaEvento } from '../../utils/formatFecha';
import type { EstadoGaleria } from '../../data/mockGallery';

const ETIQUETAS_ESTADO: Record<EstadoGaleria, string> = {
  borrador: 'Borrador',
  publicada: 'Publicada',
  archivada: 'Archivada',
};

type FiltroChip = 'todas' | 'recientes' | 'antiguas' | 'borrador' | 'publicada';

const CHIPS: { id: FiltroChip; label: string }[] = [
  { id: 'todas', label: 'Todas' },
  { id: 'recientes', label: 'Recientes' },
  { id: 'antiguas', label: 'Antiguas' },
  { id: 'borrador', label: 'Borradores' },
  { id: 'publicada', label: 'Publicadas' },
];

export default function AdminDashboard() {
  const { eventos, getFotosDeEvento, tags, eliminarGalerias } = useAdminData();
  const [busqueda, setBusqueda] = useState('');
  const [chip, setChip] = useState<FiltroChip>('todas');
  const [tagFiltro, setTagFiltro] = useState<string>('todas');
  const [tagMenuAbierto, setTagMenuAbierto] = useState(false);
  const [seleccion, setSeleccion] = useState<Set<string>>(new Set());

  const eventosFiltrados = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    let lista = eventos.filter(
      (e) => !q || e.nombreEvento.toLowerCase().includes(q) || e.slug.toLowerCase().includes(q),
    );

    if (tagFiltro !== 'todas') {
      lista = lista.filter((e) => e.tagIds.includes(tagFiltro));
    }

    if (chip === 'borrador' || chip === 'publicada') {
      lista = lista.filter((e) => e.estado === chip);
    }

    lista = [...lista];
    if (chip === 'recientes') {
      lista.sort((a, b) => b.creadoEn - a.creadoEn);
    } else if (chip === 'antiguas') {
      lista.sort((a, b) => a.creadoEn - b.creadoEn);
    } else {
      lista.sort((a, b) => b.creadoEn - a.creadoEn);
    }

    return lista;
  }, [busqueda, chip, tagFiltro, eventos]);

  const nombreTag = (id: string) => tags.find((t) => t.id === id)?.nombre ?? '';

  const alternarSeleccion = (id: string) => {
    setSeleccion((prev) => {
      const siguiente = new Set(prev);
      if (siguiente.has(id)) siguiente.delete(id);
      else siguiente.add(id);
      return siguiente;
    });
  };

  const eliminarSeleccionadas = () => {
    if (seleccion.size === 0) return;
    const ok = window.confirm(`¿Eliminar ${seleccion.size} galería${seleccion.size === 1 ? '' : 's'}? Esta acción no se puede deshacer.`);
    if (!ok) return;
    eliminarGalerias(Array.from(seleccion));
    setSeleccion(new Set());
  };

  return (
    <div>
      <div className="dash-topbar">
        <div>
          <span className="eyebrow">Panel de administración</span>
          <h1 className="admin__title">Galerías</h1>
        </div>
        <Link to="/admin/galerias/nueva" className="admin-btn admin-btn--primary">
          <Plus size={16} />
          Añadir nueva galería
        </Link>
      </div>

      <div className="dash-toolbar">
        <div className="dash-search">
          <Search size={16} />
          <label className="visually-hidden" htmlFor="busqueda-galerias">
            Buscar galerías por nombre o slug
          </label>
          <input
            id="busqueda-galerias"
            type="search"
            placeholder="Buscar por nombre de evento…"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
          />
        </div>

        <div className="dash-chips" role="tablist" aria-label="Filtrar galerías">
          {CHIPS.map((c) => (
            <button
              key={c.id}
              type="button"
              className={`dash-chip ${chip === c.id ? 'is-active' : ''}`}
              onClick={() => setChip(c.id)}
            >
              {c.label}
            </button>
          ))}
        </div>

        <div className="dash-spacer" />

        <div className="dash-tag-dropdown">
          <button type="button" className="dash-tag-btn" onClick={() => setTagMenuAbierto((v) => !v)}>
            Categoría: {tagFiltro === 'todas' ? 'Todas' : nombreTag(tagFiltro)}
            <ChevronDown size={14} />
          </button>
          {tagMenuAbierto && (
            <div className="dash-tag-menu" role="menu">
              <button type="button" onClick={() => { setTagFiltro('todas'); setTagMenuAbierto(false); }}>
                Todas
              </button>
              {tags.map((t) => (
                <button key={t.id} type="button" onClick={() => { setTagFiltro(t.id); setTagMenuAbierto(false); }}>
                  {t.nombre}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {seleccion.size > 0 && (
        <div className="dash-bulkbar" role="status">
          <span>{seleccion.size} seleccionada{seleccion.size === 1 ? '' : 's'}</span>
          <button type="button" className="admin-btn admin-btn--danger" onClick={eliminarSeleccionadas}>
            <Trash2 size={14} />
            Eliminar seleccionadas
          </button>
          <button type="button" className="admin-btn" onClick={() => setSeleccion(new Set())}>
            Cancelar
          </button>
        </div>
      )}

      {eventosFiltrados.length === 0 ? (
        <p className="gallery-list__empty">No hay galerías que coincidan con tu búsqueda.</p>
      ) : (
        <div className="dash-grid">
          {eventosFiltrados.map((evento) => {
            const cantidadFotos = getFotosDeEvento(evento.id).length;
            const publicada = evento.estado === 'publicada';
            const marcada = seleccion.has(evento.id);
            return (
              <article key={evento.id} className={`dash-card ${marcada ? 'is-selected' : ''}`}>
                <div className="dash-card__thumb">
                  {evento.portada.imagenUrl ? (
                    <img src={evento.portada.imagenUrl} alt="" />
                  ) : (
                    <PlaceholderPhoto seed={evento.portada.seed} tono={evento.portada.tono} />
                  )}
                  <button
                    type="button"
                    className="dash-card__checkbox"
                    aria-pressed={marcada}
                    aria-label={`Seleccionar ${evento.nombreEvento}`}
                    onClick={() => alternarSeleccion(evento.id)}
                  >
                    {marcada && <span />}
                  </button>
                  <span className={`status-badge status-badge--${evento.estado} dash-card__badge`}>
                    {ETIQUETAS_ESTADO[evento.estado]}
                  </span>
                </div>
                <div className="dash-card__body">
                  <Link to={`/admin/galerias/${evento.slug}`} className="dash-card__name">
                    {evento.nombreEvento}
                  </Link>
                  <div className="dash-card__meta">
                    <span>
                      <Calendar size={13} />
                      {formatFechaEvento(evento.fechaEvento)}
                    </span>
                    {evento.lugar && (
                      <span>
                        <MapPin size={13} />
                        {evento.lugar}
                      </span>
                    )}
                    <span>
                      <Images size={13} />
                      {cantidadFotos} archivo{cantidadFotos === 1 ? '' : 's'}
                    </span>
                  </div>
                  <div className="dash-card__divider" />
                  <div className="dash-card__foot">
                    <span className="dash-card__slug">/{evento.slug}</span>
                    <div className="dash-card__actions">
                      {publicada ? (
                        <a
                          href={`/${evento.slug}`}
                          target="_blank"
                          rel="noreferrer"
                          className="dash-card__icon-btn"
                          aria-label={`Ver galería pública de ${evento.nombreEvento}`}
                        >
                          <Eye size={15} />
                        </a>
                      ) : (
                        <Link
                          to={`/admin/galerias/${evento.slug}`}
                          className="dash-card__icon-btn"
                          aria-label={`Editar galería ${evento.nombreEvento}`}
                        >
                          <Eye size={15} />
                        </Link>
                      )}
                      <button
                        type="button"
                        className="dash-card__icon-btn dash-card__icon-btn--danger"
                        aria-label={`Eliminar galería ${evento.nombreEvento}`}
                        onClick={() => {
                          const ok = window.confirm(`¿Eliminar la galería "${evento.nombreEvento}"? Esta acción no se puede deshacer.`);
                          if (ok) eliminarGalerias([evento.id]);
                        }}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
