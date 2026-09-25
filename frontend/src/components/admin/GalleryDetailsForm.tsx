export interface GalleryDetailsValue {
  nombreEvento: string;
  fechaEvento: string;
  lugar: string;
  slug: string;
  password: string;
  descargasHabilitadas: boolean;
  descargaPorLoteHabilitada: boolean;
  fechaExpiracion: string;
}

interface GalleryDetailsFormProps {
  valor: GalleryDetailsValue;
  onChange: (valor: GalleryDetailsValue) => void;
  slugError?: string | null;
  slugEditableManualmente?: boolean;
  onSlugTocado?: () => void;
}

export default function GalleryDetailsForm({
  valor,
  onChange,
  slugError,
  onSlugTocado,
}: GalleryDetailsFormProps) {
  const set = <K extends keyof GalleryDetailsValue>(campo: K, v: GalleryDetailsValue[K]) =>
    onChange({ ...valor, [campo]: v });

  return (
    <div className="admin-form">
      <div className="admin-form__row admin-form__row--split">
        <div>
          <label className="eyebrow" htmlFor="nombreEvento">
            Nombre del evento
          </label>
          <input
            id="nombreEvento"
            type="text"
            value={valor.nombreEvento}
            onChange={(e) => set('nombreEvento', e.target.value)}
            placeholder="Ej. Camila & Mateo"
            required
          />
        </div>
        <div>
          <label className="eyebrow" htmlFor="fechaEvento">
            Fecha del evento
          </label>
          <input
            id="fechaEvento"
            type="date"
            value={valor.fechaEvento}
            onChange={(e) => set('fechaEvento', e.target.value)}
            required
          />
        </div>
      </div>

      <div className="admin-form__row">
        <label className="eyebrow" htmlFor="lugar">
          Lugar
        </label>
        <input
          id="lugar"
          type="text"
          value={valor.lugar}
          onChange={(e) => set('lugar', e.target.value)}
          placeholder="Ej. Hacienda Los Almendros, Valle de Bravo"
        />
      </div>

      <div className="admin-form__row">
        <label className="eyebrow" htmlFor="slug">
          Slug (URL de la galería)
        </label>
        <input
          id="slug"
          type="text"
          value={valor.slug}
          onChange={(e) => {
            onSlugTocado?.();
            set('slug', e.target.value);
          }}
          required
        />
        <p className="admin-form__hint">gallery.memoriasfilms.com/{valor.slug || '...'}</p>
        {slugError && <p className="admin-form__error">{slugError}</p>}
      </div>

      <div className="admin-form__row">
        <label className="eyebrow" htmlFor="password">
          Contraseña de la galería
        </label>
        <input
          id="password"
          type="text"
          value={valor.password}
          onChange={(e) => set('password', e.target.value)}
          placeholder="Ej. camilaymateo2026"
          required
        />
        <p className="admin-form__hint">Se guarda hasheada en el backend, nunca en texto plano.</p>
      </div>

      <div className="admin-form__row admin-form__row--split">
        <label className="admin-toggle">
          <div>
            <p className="admin-toggle__label">Descarga individual</p>
            <p className="admin-toggle__hint">Permite descargar una foto a la vez.</p>
          </div>
          <input
            type="checkbox"
            checked={valor.descargasHabilitadas}
            onChange={(e) => set('descargasHabilitadas', e.target.checked)}
          />
        </label>
        <label className="admin-toggle">
          <div>
            <p className="admin-toggle__label">Descarga por lote</p>
            <p className="admin-toggle__hint">Permite descargar todo en un ZIP.</p>
          </div>
          <input
            type="checkbox"
            checked={valor.descargaPorLoteHabilitada}
            onChange={(e) => set('descargaPorLoteHabilitada', e.target.checked)}
          />
        </label>
      </div>

      <div className="admin-form__row">
        <label className="eyebrow" htmlFor="fechaExpiracion">
          Fecha de expiración (opcional)
        </label>
        <input
          id="fechaExpiracion"
          type="date"
          value={valor.fechaExpiracion}
          onChange={(e) => set('fechaExpiracion', e.target.value)}
        />
        <p className="admin-form__hint">Después de esta fecha, la galería deja de ser accesible.</p>
      </div>
    </div>
  );
}
