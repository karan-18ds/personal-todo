import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext.jsx';

export default function Layout({ children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <>
      <header className="topbar">
        <span className="brand">Taskpad</span>
        <nav>
          <NavLink to="/" end>Tasks</NavLink>
          <NavLink to="/profile">Profile</NavLink>
        </nav>
        <div className="who">
          <span>{user.name}</span>
          <button className="btn ghost" onClick={() => { logout(); navigate('/login'); }}>Log out</button>
        </div>
      </header>
      <main>{children}</main>
    </>
  );
}