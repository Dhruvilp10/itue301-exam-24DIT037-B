import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext.jsx';

export default function NavBar() {
  const { token, role, logout } = useAuth();

  return (
    <header className="site-header">
      <Link className="brand" to={token ? '/my-parcels' : '/'}>
        SwiftParcel
      </Link>
      <nav aria-label="Main navigation">
        {token ? (
          <>
            <Link to="/book">Book a parcel</Link>
            <Link to="/my-parcels">My parcels</Link>
            {role === 'agent' && <Link to="/agent">Agent panel</Link>}
            <button className="link-button" type="button" onClick={logout}>
              Log out
            </button>
          </>
        ) : (
          <Link to="/">Log in</Link>
        )}
      </nav>
    </header>
  );
}
