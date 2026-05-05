import { NavLink } from 'react-router-dom'
import { getStoredUser } from '../services/api'

const links = [
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/products', label: 'Products' },
  { to: '/products/new', label: 'Add Product' },
  { to: '/users', label: 'Users' },
  { to: '/roles', label: 'Roles' },
]

export default function Sidebar({ open, onNavigate }) {
  const user = getStoredUser()
  return (
    <>
      <div
        className={`sidebar-backdrop ${open ? 'sidebar-backdrop--open' : ''}`}
        onClick={onNavigate}
        onKeyDown={(e) => e.key === 'Escape' && onNavigate?.()}
        role="presentation"
        aria-hidden={!open}
      />
      <aside className={`sidebar ${open ? 'sidebar--open' : ''}`} aria-label="Sidebar navigation">
        <div className="sidebar__brand">
          <span className="sidebar__mark" aria-hidden />
          <div>
            <div className="sidebar__brand-title">Control Center</div>
            <div className="sidebar__brand-sub">Product Management</div>
          </div>
        </div>
        <div className="sidebar__user">
          <strong>{user?.fullName || user?.name || 'System User'}</strong>
          <span>{user?.role || user?.roles?.[0] || 'Operator'}</span>
        </div>
        <nav className="sidebar__nav">
          {links.map(({ to, label, end }) => (
            <NavLink
              key={to}
              to={to}
              end={Boolean(end)}
              onClick={onNavigate}
              className={({ isActive }) =>
                isActive ? 'sidebar__link sidebar__link--active' : 'sidebar__link'
              }
            >
              <span className="sidebar__dot" aria-hidden />
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="sidebar__footer">
          <p className="sidebar__hint">Tip: sign in to unlock protected analytics and mutations.</p>
        </div>
      </aside>
    </>
  )
}
