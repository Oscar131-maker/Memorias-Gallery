import { Navigate, Route, Routes } from 'react-router-dom';
import GalleryLanding from './pages/GalleryLanding';
import GalleryView from './pages/GalleryView';
import AdminLayout from './pages/admin/AdminLayout';
import AdminLogin from './pages/admin/AdminLogin';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminGalleryForm from './pages/admin/AdminGalleryForm';
import AdminGalleryEdit from './pages/admin/AdminGalleryEdit';
import { AdminDataProvider } from './context/AdminDataContext';

export default function App() {
  return (
    <AdminDataProvider>
      <Routes>
        <Route path="/" element={<Navigate to="/admin" replace />} />

        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<AdminDashboard />} />
          <Route path="galerias/nueva" element={<AdminGalleryForm />} />
          <Route path="galerias/:slug" element={<AdminGalleryEdit />} />
        </Route>

        <Route path="/:slug" element={<GalleryLanding />} />
        <Route path="/:slug/galeria" element={<GalleryView />} />
      </Routes>
    </AdminDataProvider>
  );
}
