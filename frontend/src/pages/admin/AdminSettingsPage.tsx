import { useState, type FormEvent } from 'react';
import { Save } from 'lucide-react';
import './AdminSettingsPage.css';
import { useAdminData } from '../../context/AdminDataContext';

export default function AdminSettingsPage() {
  const { settings, actualizarSettings } = useAdminData();
  const [valor, setValor] = useState(settings);
  const [guardado, setGuardado] = useState(false);

  const guardar = async (e: FormEvent) => {
    e.preventDefault();
    await actualizarSettings(valor);
    setGuardado(true);
    setTimeout(() => setGuardado(false), 2400);
  };

  return (
    <div>
      <div className="dash-topbar">
        <div>
          <span className="eyebrow">Panel de administración</span>
          <h1 className="admin__title">Ajustes</h1>
        </div>
      </div>

      <form onSubmit={guardar} className="settings-page__grid">
        <section className="form-card">
          <h2 className="form-card__title">Datos del estudio</h2>
          <p className="form-card__subtitle">Se usan en el correo de bienvenida y en el pie de las galerías públicas.</p>

          <div className="admin-form">
            <div className="admin-form__row">
              <label className="eyebrow" htmlFor="estudio-nombre">
                Nombre del estudio
              </label>
              <input
                id="estudio-nombre"
                type="text"
                value={valor.estudioNombre}
                onChange={(e) => setValor({ ...valor, estudioNombre: e.target.value })}
              />
            </div>

            <div className="admin-form__row">
              <label className="eyebrow" htmlFor="estudio-email">
                Correo de contacto
              </label>
              <input
                id="estudio-email"
                type="email"
                value={valor.estudioEmail}
                onChange={(e) => setValor({ ...valor, estudioEmail: e.target.value })}
              />
            </div>
          </div>
        </section>

        <section className="form-card">
          <h2 className="form-card__title">Marca y galerías</h2>
          <p className="form-card__subtitle">Color de acento y expiración por defecto para galerías nuevas.</p>

          <div className="admin-form">
            <div className="admin-form__row">
              <label className="eyebrow" htmlFor="color-marca">
                Color de marca
              </label>
              <div className="settings-page__color-row">
                <input
                  id="color-marca"
                  type="color"
                  value={valor.colorMarca}
                  onChange={(e) => setValor({ ...valor, colorMarca: e.target.value })}
                  className="settings-page__color-input"
                />
                <span className="settings-page__color-value">{valor.colorMarca}</span>
              </div>
            </div>

            <div className="admin-form__row">
              <label className="eyebrow" htmlFor="dias-expiracion">
                Días de expiración por defecto
              </label>
              <input
                id="dias-expiracion"
                type="number"
                min={0}
                value={valor.diasExpiracionDefault}
                onChange={(e) => setValor({ ...valor, diasExpiracionDefault: Number(e.target.value) || 0 })}
              />
              <p className="admin-form__hint">
                Se usa como sugerencia al crear una galería nueva; siempre se puede cambiar por evento.
              </p>
            </div>
          </div>
        </section>

        <div className="settings-page__actions">
          <button type="submit" className="admin-btn admin-btn--primary">
            <Save size={15} />
            Guardar cambios
          </button>
          {guardado && <span className="settings-page__saved">Guardado ✓</span>}
        </div>
      </form>
    </div>
  );
}
