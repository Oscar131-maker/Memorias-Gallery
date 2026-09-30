import { useState, type FormEvent } from 'react';
import './AdminCategoryManager.css';
import { useAdminData } from '../../context/AdminDataContext';
import type { Category } from '../../data/mockGallery';

interface AdminCategoryManagerProps {
  eventId: string;
  categorias: Category[];
}

export default function AdminCategoryManager({ eventId, categorias }: AdminCategoryManagerProps) {
  const { agregarCategoria, renombrarCategoria, eliminarCategoria, moverCategoria } = useAdminData();
  const [nombreNueva, setNombreNueva] = useState('');

  const alAgregar = async (e: FormEvent) => {
    e.preventDefault();
    if (!nombreNueva.trim()) return;
    await agregarCategoria(eventId, nombreNueva.trim());
    setNombreNueva('');
  };

  return (
    <div>
      <ul className="category-manager__list">
        {categorias.map((cat, idx) => (
          <li key={cat.id} className="category-manager__item">
            <div className="category-manager__order">
              <button type="button" onClick={() => void moverCategoria(cat.id, -1)} disabled={idx === 0} aria-label="Subir">
                ↑
              </button>
              <button
                type="button"
                onClick={() => void moverCategoria(cat.id, 1)}
                disabled={idx === categorias.length - 1}
                aria-label="Bajar"
              >
                ↓
              </button>
            </div>
            <input
              type="text"
              value={cat.nombre}
              onChange={(e) => void renombrarCategoria(cat.id, e.target.value)}
              aria-label="Nombre de categoría"
            />
            <button
              type="button"
              className="category-manager__delete"
              onClick={() => void eliminarCategoria(cat.id)}
              aria-label="Eliminar categoría"
            >
              Eliminar
            </button>
          </li>
        ))}
      </ul>

      <form onSubmit={alAgregar} className="category-manager__add">
        <input
          type="text"
          value={nombreNueva}
          onChange={(e) => setNombreNueva(e.target.value)}
          placeholder="Ej. Cóctel de bienvenida"
        />
        <button type="submit" className="admin-btn">
          + Agregar categoría
        </button>
      </form>
    </div>
  );
}
