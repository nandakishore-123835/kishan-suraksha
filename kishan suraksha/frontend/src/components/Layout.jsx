import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Layout.css';

export default function Layout({ children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isAdmin = user?.role === 'admin';
  const nav = isAdmin
    ? [
        { to: '/admin', label: 'Dashboard' },
        { to: '/admin/farmers', label: 'Farmers' },
        { to: '/admin/sos', label: 'SOS Alerts' },
        { to: '/admin/alerts', label: 'Publish Alert' },
      ]
    : [
        { to: '/', label: 'Home' },
        { to: '/weather', label: 'Weather' },
        { to: '/alerts', label: 'Alerts & SOS' },
        { to: '/farms', label: 'My Farms' },
        { to: '/schemes', label: 'Schemes' },
      ];

  return (
    <div className="layout">
      <header className="layout-header">
        <Link to={isAdmin ? '/admin' : '/'} className="logo">
          <span className="logo-icon">🌾</span>
          <span>Kisan Suraksha</span>
        </Link>
        <nav className="nav">
          {nav.map(({ to, label }) => (
            <Link key={to} to={to} className={location.pathname === to ? 'active' : ''}>{label}</Link>
          ))}
        </nav>
        <div className="user-menu">
          <span className="user-name">{user?.name}</span>
          <button type="button" className="btn btn-outline" onClick={handleLogout}>Logout</button>
        </div>
      </header>
      <main className="layout-main">{children}</main>
    </div>
  );
}
