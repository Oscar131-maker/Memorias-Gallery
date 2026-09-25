import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import GalleryDetailsForm, { type GalleryDetailsValue } from '../../components/admin/GalleryDetailsForm';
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
  const { crearGaleria, slugDisponible } = useAdminData();
  const [valor, setValor] = useState(VALOR_INICIAL);
  const [slugTocadoManualmente, setSlugTocadoManualmente] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const alCambiarNombre = (siguiente: GalleryDetailsValue) => {
    if (!slugTocadoManualmente) {
      setValor({ ...siguiente, slug: slugify(siguiente.nombreEvento) });
    } else {
      setValor(siguiente);
    }
  };

  const slugError = valor.slug && !slugDisponible(valor.slug) ? 'Ese slug ya está en uso por otra galería.' : null;

  const alEnviar = (e: FormEvent) => {
    e.preventDefault();
    if (slugError || !valor.slug) {
      setError('Corrige el slug antes de continuar.');
      return;
    }
    const nuevo = crearGaleria({
      ...valor,
      fechaExpiracion: valor.fechaExpiracion || null,
    });
    navigate(`/admin/galerias/${nuevo.slug}`);
  };

  return (
    <div>
      <nav className="admin-breadcrumbs" aria-label="Ruta de navegación">
        <Link to="/admin">Galerías</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">Nueva galería</span>
      </nav>
      <h1 className="admin__title">Nueva galería</h1>

      <form onSubmit={alEnviar} style={{ marginTop: 'var(--space-3)' }}>
        <GalleryDetailsForm
          valor={valor}
          onChange={alCambiarNombre}
          slugError={slugError}
          onSlugTocado={() => setSlugTocadoManualmente(true)}
        />
        {error && (
          <p className="admin-form__error" style={{ marginTop: 'var(--space-2)' }}>
            {error}
          </p>
        )}
        <div style={{ marginTop: 'var(--space-3)', display: 'flex', gap: 'var(--space-2)' }}>
          <button type="submit" className="admin-btn admin-btn--primary">
            Crear galería
          </button>
          <Link to="/admin" className="admin-btn">
            Cancelar
          </Link>
        </div>
      </form>
    </div>
  );
}
