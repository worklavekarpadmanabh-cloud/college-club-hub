import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/auth');
  }

  return (
    <header className="navbar">
      <Link to="/" className="brand">
        College Club Hub
      </Link>

      <nav className="nav-links">
        <NavLink to="/" end>
          Feed
        </NavLink>

        {user?.role === 'student' && (
          <NavLink to="/my-registrations">My Registrations</NavLink>
        )}

        {user?.role === 'club_admin' && (
          <NavLink to="/admin">Admin Console</NavLink>
        )}
      </nav>

      <div className="nav-actions">
        {user ? (
          <>
            <span className="user-pill">
              {user.name} · <strong>{user.role}</strong>
            </span>
            <button type="button" onClick={handleLogout}>
              Logout
            </button>
          </>
        ) : (
          <Link to="/auth" className="btn-link">
            Login / Register
          </Link>
        )}
      </div>
    </header>
  );
}