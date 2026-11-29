import { NavLink, Outlet } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { Logo } from './Logo'

const TABS = [
  { to: '/', label: 'Home', end: true },
  { to: '/stats', label: 'Statistik', end: false },
  { to: '/options', label: 'Optionen', end: false },
]

export function Layout() {
  return (
    <main>
      <header className="app-header">
        <h1 className="brand"><Logo size={40} /> Moment</h1>
        <button className="link-button" onClick={() => supabase.auth.signOut()}>Abmelden</button>
      </header>
      <nav className="tabs">
        {TABS.map((t) => (
          <NavLink key={t.to} to={t.to} end={t.end} className={({ isActive }) => `tab${isActive ? ' on' : ''}`}>
            {t.label}
          </NavLink>
        ))}
      </nav>
      <Outlet />
    </main>
  )
}
