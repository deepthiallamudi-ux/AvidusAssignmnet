import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import '../styles/Header.css';

const Header = () => {
  const navigate = useNavigate();
  const { user, logout, isAdmin } = useAuth();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="header">
      <div className="header-left">
        <h1 className="app-title">AVIDUS Dashboard</h1>
      </div>
      <div className="header-right">
        <div className="user-info">
          {user && (
            <>
              <span className="user-name">{user.name}</span>
              {isAdmin() && <span className="admin-badge">Admin</span>}
            </>
          )}
        </div>
        <button onClick={handleLogout} className="logout-btn">
          Logout
        </button>
      </div>
    </header>
  );
};

export default Header;
