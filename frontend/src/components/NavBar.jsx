import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './NavBar.css';

const NavBar = () => {
  const { token, role, logout } = useAuth();

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-brand">
          <span className="brand-icon">📦</span>
          <span className="brand-name">SwiftParcel</span>
        </Link>

        <div className="navbar-links">
          {!token ? (
            <Link to="/" className="nav-link">Login</Link>
          ) : (
            <>
              <Link to="/book" className="nav-link">Book Parcel</Link>
              <Link to="/my-parcels" className="nav-link">My Parcels</Link>
              {role === 'agent' && (
                <Link to="/agent" className="nav-link">Agent Panel</Link>
              )}
              <button onClick={logout} className="logout-btn">
                Logout
              </button>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default NavBar;
