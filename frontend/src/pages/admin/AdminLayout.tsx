import { Navigate, Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { Images, Tag, Users, Settings, LogOut } from 'lucide-react';
import '../../styles/admin.css';
import { adminAutenticado, cerrarSesionAdmin } from '../../hooks/useAdminSession';

const NAV_ITEMS = [
  { to: '/admin', label: 'Galerías', icon: Images, disabled: false },
  { to: '/admin/categorias', label: 'Categorías', icon: Tag, disabled: false },
  { to: '/admin/clientes', label: 'Clientes', icon: Users, disabled: false },
  { to: '/admin/ajustes', label: 'Ajustes', icon: Settings, disabled: false },
];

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

  return (
    <div className="admin-shell">
      <a href="#contenido-admin" className="skip-link">
        Saltar al contenido
      </a>
      <aside className="admin-sidebar">
        <div className="admin-sidebar__brand-row">
          <span className="admin-sidebar__brand">MEMORIAS</span>
          <div className="admin-sidebar__sprocket" aria-hidden="true">
            {Array.from({ length: 13 }).map((_, i) => (
              <span key={i} />
            ))}
          </div>
        </div>

        <nav className="admin-sidebar__nav" aria-label="Navegación del panel">
          {NAV_ITEMS.map((item) => {
            const activo =
              item.to === '/admin'
                ? location.pathname === '/admin'
                : location.pathname.startsWith(item.to);
            const Icon = item.icon;
            if (item.disabled) {
              return (
                <span key={item.to} className="admin-sidebar__item admin-sidebar__item--disabled" title="Próximamente">
                  <Icon size={18} />
                  {item.label}
                </span>
              );
            }
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`admin-sidebar__item ${activo ? 'is-active' : ''}`}
                aria-current={activo ? 'page' : undefined}
              >
                <Icon size={18} />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="admin-sidebar__spacer" />

        <button type="button" className="admin-sidebar__user" onClick={salir} title="Cerrar sesión">
          <span className="admin-sidebar__avatar">AD</span>
          <span className="admin-sidebar__user-text">
            <span className="admin-sidebar__user-name">Admin</span>
            <span className="admin-sidebar__user-role">Estudio Memorias</span>
          </span>
          <LogOut size={16} className="admin-sidebar__logout-icon" />
        </button>
      </aside>
      <main className="admin-main" id="contenido-admin">
        <Outlet />
      </main>
    </div>
  );
}
