import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const NavBar = () => {
  const { customer, token, role, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const isActive = (path) => (location.pathname === path ? 'nav-link active' : 'nav-link');

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to={token ? (role === 'agent' ? '/agent' : '/my-parcels') : '/'} className="navbar-brand">
          <span className="brand-badge">SP</span>
          <span>SwiftParcel</span>
        </Link>

        <nav className="navbar-links" aria-label="Primary Navigation">
          {!token && (
            <Link to="/" className={isActive('/')}>
              Sign In
            </Link>
          )}

          {token && role !== 'agent' && (
            <>
              <Link to="/book" className={isActive('/book')}>
                Book Parcel
              </Link>
              <Link to="/my-parcels" className={isActive('/my-parcels')}>
                My Parcels
              </Link>
            </>
          )}

          {token && role === 'agent' && (
            <>
              <Link to="/agent" className={isActive('/agent')}>
                Agent Panel
              </Link>
              <Link to="/my-parcels" className={isActive('/my-parcels')}>
                Parcels View
              </Link>
            </>
          )}

          {token && (
            <div className="nav-user-group">
              <span className="nav-user-pill">
                {customer?.name || 'User'} ({role})
              </span>
              <button type="button" className="btn btn-outline-light" onClick={handleLogout}>
                Logout
              </button>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
};

export default NavBar;
