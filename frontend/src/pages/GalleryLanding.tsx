import { useEffect, useState, type FormEvent } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import './GalleryLanding.css';
import PlaceholderPhoto from '../components/PlaceholderPhoto';
import { desbloquearGaleria } from '../hooks/useGallerySession';
import { formatFechaEvento } from '../utils/formatFecha';
import { obtenerGaleriaPublica, desbloquearGaleria as desbloquearApi } from '../api/public';
import type { GalleryEvent } from '../data/mockGallery';

const MAX_INTENTOS = 5;

export default function GalleryLanding() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [evento, setEvento] = useState<GalleryEvent | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [password, setPassword] = useState('');
  const [intentos, setIntentos] = useState(0);
  const [enviando, setEnviando] = useState(false);

  useEffect(() => {
    if (!slug) return;
    let cancelado = false;
    obtenerGaleriaPublica(slug)
      .then((ev) => {
        if (!cancelado) setEvento(ev);
      })
      .catch(() => {
        if (!cancelado) setEvento(null);
      });
    return () => { cancelado = true; };
  }, [slug]);

  if (!slug || !evento) {
    return (
      <div className="landing landing--missing">
        <p className="eyebrow">404</p>
        <h1>Esta galería no está disponible</h1>
        <p>Verifica el enlace que recibiste o contacta a Memorias.</p>
      </div>
    );
  }

  const expirada = evento.fechaExpiracion !== null && new Date(evento.fechaExpiracion) < new Date();

  if (expirada) {
    return (
      <div className="landing landing--missing">
        <p className="eyebrow">Galería expirada</p>
        <h1>{evento.nombreEvento}</h1>
        <p>El acceso a esta galería ha vencido. Contacta a Memorias si necesitas volver a verla.</p>
      </div>
    );
  }

  const bloqueado = intentos >= MAX_INTENTOS;

  const alEnviar = async (e: FormEvent) => {
    e.preventDefault();
    if (bloqueado) return;
    setEnviando(true);
    setError(null);

    try {
      await desbloquearApi(slug, password);
      desbloquearGaleria(slug, password);
      navigate(`/${slug}/galeria`);
    } catch (err) {
      const siguienteIntentos = intentos + 1;
      setIntentos(siguienteIntentos);
      setError(
        siguienteIntentos >= MAX_INTENTOS
          ? 'Demasiados intentos. Espera unos minutos e inténtalo de nuevo.'
          : 'Contraseña incorrecta. Verifica e inténtalo de nuevo.',
      );
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div className="landing">
      {evento.portada.imagenUrl ? (
        <img src={evento.portada.imagenUrl} alt="" className="landing__cover" />
      ) : (
        <PlaceholderPhoto seed={evento.portada.seed} tono={evento.portada.tono} className="landing__cover" />
      )}
      <div className="landing__vignette" />

      <header className="landing__brand">
        <span className="landing__brand-mark">MEMORIAS</span>
      </header>

      <main className="landing__content">
        <p className="eyebrow">Galería privada</p>
        <h1 className="landing__title">{evento.nombreEvento}</h1>
        <p className="landing__meta">
          {formatFechaEvento(evento.fechaEvento)} · {evento.lugar}
        </p>

        <div className="ticket">
          <div className="ticket__body">
            <p className="ticket__label">Esta galería es privada</p>
            <form onSubmit={alEnviar} className="ticket__form">
              <label className="ticket__field">
                <span className="eyebrow">Contraseña</span>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Escribe la contraseña que te compartimos"
                  disabled={bloqueado}
                  autoFocus
                  required
                />
              </label>
              <button type="submit" className="ticket__submit" disabled={enviando || bloqueado}>
                {enviando ? 'Verificando…' : 'Entrar a la galería'}
              </button>
            </form>
            {error && (
              <p className="ticket__error" role="alert">
                {error}
              </p>
            )}
            <p className="ticket__hint">¿No tienes la contraseña? Pídesela a quien te compartió este enlace.</p>
          </div>
        </div>
      </main>
    </div>
  );
}
