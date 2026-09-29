import { useState, type FormEvent } from 'react';
import { Plus, Tag as TagIcon, Trash2 } from 'lucide-react';
import './AdminCategoriesPage.css';
import { useAdminData } from '../../context/AdminDataContext';

export default function AdminCategoriesPage() {
  const { tags, agregarTag, eliminarTag, contarGaleriasPorTag } = useAdminData();
  const [nombreNuevo, setNombreNuevo] = useState('');

  const alAgregar = (e: FormEvent) => {
    e.preventDefault();
    if (!nombreNuevo.trim()) return;
    agregarTag(nombreNuevo.trim());
    setNombreNuevo('');
  };

  const eliminar = (tagId: string, nombre: string) => {
    const usos = contarGaleriasPorTag(tagId);
    const mensaje =
      usos > 0
        ? `"${nombre}" se usa en ${usos} galería${usos === 1 ? '' : 's'}. ¿Eliminarla de todas formas?`
        : `¿Eliminar la categoría "${nombre}"?`;
    if (window.confirm(mensaje)) eliminarTag(tagId);
  };

  return (
    <div>
      <div className="dash-topbar">
        <div>
          <span className="eyebrow">Panel de administración</span>
          <h1 className="admin__title">Categorías</h1>
        </div>
      </div>
      <p className="admin-form__hint" style={{ marginBottom: 'var(--space-3)' }}>
        Etiquetas globales para clasificar galerías completas (Bodas, Bautizos…). No confundir con las secciones
        internas de fotos de cada galería (Ceremonia, Recepción…), que se editan desde cada galería.
      </p>

      <div className="categories-page__grid">
        <section className="form-card">
          <h2 className="form-card__title">Nueva categoría</h2>
          <form onSubmit={alAgregar} className="categories-page__add">
            <input
              type="text"
              value={nombreNuevo}
              onChange={(e) => setNombreNuevo(e.target.value)}
              placeholder="Nombre de la categoría…"
            />
            <button type="submit" className="admin-btn admin-btn--primary">
              <Plus size={14} />
              Agregar
            </button>
          </form>
        </section>

        <section className="form-card categories-page__list-card">
          <h2 className="form-card__title">
            Todas las categorías <span className="categories-page__count">({tags.length})</span>
          </h2>
          {tags.length === 0 ? (
            <p className="admin-form__hint">Todavía no hay categorías creadas.</p>
          ) : (
            <ul className="categories-page__list">
              {tags.map((tag) => {
                const usos = contarGaleriasPorTag(tag.id);
                return (
                  <li key={tag.id} className="categories-page__row">
                    <span className="categories-page__icon">
                      <TagIcon size={15} />
                    </span>
                    <span className="categories-page__name">{tag.nombre}</span>
                    <span className="categories-page__usage">
                      {usos} galería{usos === 1 ? '' : 's'}
                    </span>
                    <button
                      type="button"
                      className="categories-page__delete"
                      aria-label={`Eliminar categoría ${tag.nombre}`}
                      onClick={() => eliminar(tag.id, tag.nombre)}
                    >
                      <Trash2 size={14} />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
