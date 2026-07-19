import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';

export function Layout() {
  const { user, logout } = useAuth();

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand">Military Asset Management</div>
        <nav className="nav">
          <NavLink to="/" end>
            Dashboard
          </NavLink>
          <NavLink to="/purchases">Purchases</NavLink>
          <NavLink to="/transfers">Transfers</NavLink>
          {user?.role !== 'logistics_officer' && (
            <NavLink to="/assignments">Assignments &amp; Expenditures</NavLink>
          )}
          {user?.role === 'admin' && <NavLink to="/admin">Admin</NavLink>}
        </nav>
        <div className="user-box">
          <span className="user-name">
            {user?.name} <span className="user-role">({user?.role.replace('_', ' ')})</span>
          </span>
          <button className="btn-link" onClick={logout}>
            Log out
          </button>
        </div>
      </header>
      <main className="content">
        <Outlet />
      </main>
    </div>
  );
}
