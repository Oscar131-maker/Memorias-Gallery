import { Navigate, Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import '../../styles/admin.css';
import { adminAutenticado, cerrarSesionAdmin } from '../../hooks/useAdminSession';

export default function AdminLayout() {
  const navigate = useNavigate();
  const location = useLocation();

  if (!adminAutenticado()) {
    return <Navigate to="/admin/login" replace />;
  }

  const salir = () => {
    cerrarSesionAdmin();
    navigate('/admin/login');
  };

  const enGalerias = location.pathname === '/admin';

  return (
    <div className="admin">
      <a href="#contenido-admin" className="skip-link">
        Saltar al contenido
      </a>
      <header className="admin__topbar">
        <Link to="/admin" className="admin__brand">
          <strong>MEMORIAS</strong>
          <span>ADMIN</span>
        </Link>
        <nav className="admin__nav" aria-label="Navegación del panel">
          <Link to="/admin" aria-current={enGalerias ? 'page' : undefined}>
            Galerías
          </Link>
          <Link to="/admin/galerias/nueva">+ Nueva galería</Link>
          <button type="button" className="admin__logout" onClick={salir}>
            Cerrar sesión
          </button>
        </nav>
      </header>
      <main className="admin__main" id="contenido-admin">
        <Outlet />
      </main>
    </div>
  );
}
