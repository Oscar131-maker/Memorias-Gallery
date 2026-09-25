import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import '../../styles/admin.css';
import './AdminLogin.css';
import { CREDENCIALES_DEMO, adminAutenticado, iniciarSesionAdmin } from '../../hooks/useAdminSession';
import { Navigate } from 'react-router-dom';

export default function AdminLogin() {
  const navigate = useNavigate();
  const [usuario, setUsuario] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  if (adminAutenticado()) {
    return <Navigate to="/admin" replace />;
  }

  const alEnviar = (e: FormEvent) => {
    e.preventDefault();
    // Simula el login JWT de admin (usuario/contraseña del equipo Memorias).
    // Distinto del flujo de contraseña de galería del cliente.
    if (usuario === CREDENCIALES_DEMO.usuario && password === CREDENCIALES_DEMO.password) {
      iniciarSesionAdmin();
      navigate('/admin');
    } else {
      setError('Usuario o contraseña incorrectos.');
    }
  };

  return (
    <div className="admin-login">
      <form className="admin-login__card admin-form" onSubmit={alEnviar}>
        <div>
          <span className="eyebrow">Memorias · Admin</span>
          <h1 className="admin-login__title">Acceso del equipo</h1>
        </div>

        <div className="admin-form__row">
          <label className="eyebrow" htmlFor="usuario">
            Usuario
          </label>
          <input id="usuario" type="text" value={usuario} onChange={(e) => setUsuario(e.target.value)} autoFocus required />
        </div>

        <div className="admin-form__row">
          <label className="eyebrow" htmlFor="password">
            Contraseña
          </label>
          <input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        </div>

        {error && <p className="admin-form__error">{error}</p>}

        <button type="submit" className="admin-btn admin-btn--primary">
          Entrar al panel
        </button>
        <p className="admin-form__hint">Demo: usuario "equipo", contraseña "memorias-admin".</p>
      </form>
    </div>
  );
}
