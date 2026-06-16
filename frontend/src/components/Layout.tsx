import { LogOut, Shield, Store, UserRound } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function Layout({ title, children }: { title: string; children: ReactNode }) {
  const { user, logout } = useAuth();
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div>
          <div className="brand">Store Ratings</div>
          <div className="profile">
            {user?.role === 'admin' ? <Shield /> : user?.role === 'owner' ? <Store /> : <UserRound />}
            <div>
              <strong>{user?.name}</strong>
              <span>{user?.role}</span>
            </div>
          </div>
        </div>
        <nav>
          {user?.role === 'admin' && <Link to="/admin">Admin</Link>}
          {user?.role === 'user' && <Link to="/stores">Stores</Link>}
          {user?.role === 'owner' && <Link to="/owner">Dashboard</Link>}
        </nav>
        <button className="ghost" onClick={logout}><LogOut size={18} /> Logout</button>
      </aside>
      <main>
        <header className="topbar">
          <h1>{title}</h1>
        </header>
        {children}
      </main>
    </div>
  );
}
