import { useEffect, useState, type FormEvent } from 'react';
import { Plus, X } from 'lucide-react';
import './GalleryTagsCard.css';
import { useAdminData } from '../../context/AdminDataContext';

interface GalleryTagsCardProps {
  seleccionadas: string[];
  onChange: (tagIds: string[]) => void;
}

export default function GalleryTagsCard({ seleccionadas, onChange }: GalleryTagsCardProps) {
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

  const alternar = (tagId: string) => {
    if (seleccionadas.includes(tagId)) {
      onChange(seleccionadas.filter((id) => id !== tagId));
    } else {
      onChange([...seleccionadas, tagId]);
    }
  };

  const alAgregar = async (e: FormEvent) => {
    e.preventDefault();
    if (!nombreNuevo.trim()) return;
    const nueva = await agregarTag(nombreNuevo.trim());
    onChange([...seleccionadas, nueva.id]);
    setNombreNuevo('');
  };

  return (
    <section className="form-card">
      <h2 className="form-card__title">Categorías</h2>
      <p className="form-card__subtitle">Clasifica esta galería para poder filtrarla luego en el panel.</p>

      <ul className="tags-card__list">
        {tags.map((tag) => (
          <li key={tag.id} className="tags-card__row">
            <label className="tags-card__left">
              <input type="checkbox" checked={seleccionadas.includes(tag.id)} onChange={() => alternar(tag.id)} />
              <span>{tag.nombre}</span>
            </label>
            <span className="tags-card__count">{usos[tag.id] ?? 0}</span>
            <button
              type="button"
              className="tags-card__delete"
              aria-label={`Eliminar categoría ${tag.nombre}`}
              onClick={() => void eliminarTag(tag.id)}
            >
              <X size={13} />
            </button>
          </li>
        ))}
      </ul>

      <div className="tags-card__divider" />

      <form onSubmit={alAgregar} className="tags-card__add">
        <input
          type="text"
          value={nombreNuevo}
          onChange={(e) => setNombreNuevo(e.target.value)}
          placeholder="Nueva categoría…"
        />
        <button type="submit" className="admin-btn admin-btn--primary" aria-label="Agregar categoría">
          <Plus size={14} />
        </button>
      </form>
    </section>
  );
}
