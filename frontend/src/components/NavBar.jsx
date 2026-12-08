import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function NavBar() {
  const { customer, token, role, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/');
  }

  const roleLabel =
    role === 'agent' ? 'Delivery agent' : role === 'admin' ? 'Admin' : 'Customer';

  return (
    <header className="app-header">
      <Link className="brand" to={token ? '/my-parcels' : '/'}>
        <span className="brand-mark" aria-hidden="true">SP</span>
        <span>SwiftParcel</span>
      </Link>

      <div className="header-right">
        <nav className="seg" aria-label="Primary navigation">
          {!token && (
            <Link to="/" className={location.pathname === '/' ? 'active' : ''}>
              Login
            </Link>
          )}
          {token && (
            <>
              <Link
                to="/book"
                className={location.pathname === '/book' ? 'active' : ''}
              >
                Book Parcel
              </Link>
              <Link
                to="/my-parcels"
                className={location.pathname === '/my-parcels' ? 'active' : ''}
              >
                My Parcels
              </Link>
              {role === 'agent' && (
                <Link
                  to="/agent"
                  className={location.pathname === '/agent' ? 'active' : ''}
                >
                  Agent Panel
                </Link>
              )}
            </>
          )}
        </nav>

        {token ? (
          <>
            <span className="who">
              {customer?.name || 'User'} · {roleLabel}
            </span>
            <button
              type="button"
              className="btn-header-logout"
              onClick={handleLogout}
            >
              Logout
            </button>
          </>
        ) : (
          <span className="who">Courier Booking &amp; Tracking</span>
        )}
      </div>
    </header>
  );
}
