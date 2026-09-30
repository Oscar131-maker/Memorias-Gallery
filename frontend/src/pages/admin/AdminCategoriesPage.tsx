import { useEffect, useState, type FormEvent } from 'react';
import { Plus, Tag as TagIcon, Trash2 } from 'lucide-react';
import './AdminCategoriesPage.css';
import { useAdminData } from '../../context/AdminDataContext';

export default function AdminCategoriesPage() {
  const { tags, agregarTag, eliminarTag, contarGaleriasPorTag } = useAdminData();
  const [nombreNuevo, setNombreNuevo] = useState('');
  const [usos, setUsos] = useState<Record<string, number>>({});

  useEffect(() => {
    let cancelado = false;
    Promise.all(tags.map(async (t) => ({ id: t.id, count: await contarGaleriasPorTag(t.id) }))).then((resultados) => {
      if (cancelado) return;
      const map: Record<string, number> = {};
      resultados.forEach((r) => { map[r.id] = r.count; });
      setUsos(map);
    });
    return () => { cancelado = true; };
  }, [tags, contarGaleriasPorTag]);

  const alAgregar = async (e: FormEvent) => {
    e.preventDefault();
    if (!nombreNuevo.trim()) return;
    await agregarTag(nombreNuevo.trim());
    setNombreNuevo('');
  };

  const eliminar = async (tagId: string, nombre: string) => {
    const count = usos[tagId] ?? 0;
    const mensaje =
      count > 0
        ? `"${nombre}" se usa en ${count} galería${count === 1 ? '' : 's'}. ¿Eliminarla de todas formas?`
        : `¿Eliminar la categoría "${nombre}"?`;
    if (window.confirm(mensaje)) await eliminarTag(tagId);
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
                const count = usos[tag.id] ?? 0;
                return (
                  <li key={tag.id} className="categories-page__row">
                    <span className="categories-page__icon">
                      <TagIcon size={15} />
                    </span>
                    <span className="categories-page__name">{tag.nombre}</span>
                    <span className="categories-page__usage">
                      {count} galería{count === 1 ? '' : 's'}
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
