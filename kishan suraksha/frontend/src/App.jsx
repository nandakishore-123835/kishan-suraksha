import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';

import Layout from './components/Layout';
import Login from './pages/Login';
import Register from './pages/Register';
import FarmerDashboard from './pages/FarmerDashboard';
import AdminDashboard from './pages/AdminDashboard';
import Alerts from './pages/Alerts';
import Schemes from './pages/Schemes';
import Weather from './pages/Weather';
import Farms from './pages/Farms';
import AdminFarmers from './pages/AdminFarmers';
import AdminSOS from './pages/AdminSOS';
import AdminPublishAlert from './pages/AdminPublishAlert';

function PrivateRoute({ children, allowRole }) {
  const { user, token } = useAuth();
  if (!token) return <Navigate to="/login" replace />;
  if (allowRole && user?.role !== allowRole) return <Navigate to={user?.role === 'admin' ? '/admin' : '/'} replace />;
  return children;
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/schemes" element={<Schemes />} />

      <Route path="/" element={<Layout><PrivateRoute allowRole="farmer"><FarmerDashboard /></PrivateRoute></Layout>} />
      <Route path="/alerts" element={<Layout><PrivateRoute allowRole="farmer"><Alerts /></PrivateRoute></Layout>} />
      <Route path="/weather" element={<Layout><PrivateRoute allowRole="farmer"><Weather /></PrivateRoute></Layout>} />
      <Route path="/farms" element={<Layout><PrivateRoute allowRole="farmer"><Farms /></PrivateRoute></Layout>} />

      <Route path="/admin" element={<Layout><PrivateRoute allowRole="admin"><AdminDashboard /></PrivateRoute></Layout>} />
      <Route path="/admin/farmers" element={<Layout><PrivateRoute allowRole="admin"><AdminFarmers /></PrivateRoute></Layout>} />
      <Route path="/admin/sos" element={<Layout><PrivateRoute allowRole="admin"><AdminSOS /></PrivateRoute></Layout>} />
      <Route path="/admin/alerts" element={<Layout><PrivateRoute allowRole="admin"><AdminPublishAlert /></PrivateRoute></Layout>} />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  );
}
