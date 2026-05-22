import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import '../styles/Sidebar.css';

const Sidebar = () => {
  const location = useLocation();
  const { isAdmin } = useAuth();
  const admin = isAdmin();
  const isActive = (path) => (location.pathname === path ? 'active' : '');

  return (
    <aside className="sidebar">
      <nav className="nav-menu">
        <div className="nav-section">
          <h3 className="nav-title">Main</h3>
          <ul className="nav-list">
            <li>
              <Link to="/dashboard" className={`nav-link ${isActive('/dashboard')}`}>
                Dashboard
              </Link>
            </li>
            <li>
              <Link to={admin ? '/admin/tasks' : '/tasks'} className={`nav-link ${isActive(admin ? '/admin/tasks' : '/tasks')}`}>
                Tasks
              </Link>
            </li>
            {admin && (
              <li>
                <Link to="/analytics" className={`nav-link ${isActive('/analytics')}`}>
                  Analytics
                </Link>
              </li>
            )}
          </ul>
        </div>

        {admin && (
          <div className="nav-section">
            <h3 className="nav-title">Admin</h3>
            <ul className="nav-list">
              <li>
                <Link to="/admin/users" className={`nav-link ${isActive('/admin/users')}`}>
                  User Management
                </Link>
              </li>
              <li>
                <Link to="/admin/logs" className={`nav-link ${isActive('/admin/logs')}`}>
                  Activity Logs
                </Link>
              </li>
            </ul>
          </div>
        )}
      </nav>
    </aside>
  );
};

export default Sidebar;
