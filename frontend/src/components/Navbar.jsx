import { Link, NavLink, useNavigate } from 'react-router-dom'
import { clearToken, getToken } from '../services/api'

export default function Navbar({ onMenuClick }) {
  const navigate = useNavigate()
  const hasToken = Boolean(getToken())

  const handleLogout = () => {
    clearToken()
    navigate('/login')
  }

  return (
    <header className="navbar">
      <div className="navbar__inner">
        <button type="button" className="navbar__burger" onClick={onMenuClick} aria-label="Open menu">
          <span />
          <span />
          <span />
        </button>
        <Link to="/" className="navbar__brand">
          <span className="navbar__logo" aria-hidden />
          <span className="navbar__title">PMS Admin</span>
        </Link>
        <nav className="navbar__links" aria-label="Primary">
          <NavLink to="/" className={({ isActive }) => (isActive ? 'navlink navlink--active' : 'navlink')} end>
            Home
          </NavLink>
          <NavLink to="/login" className={({ isActive }) => (isActive ? 'navlink navlink--active' : 'navlink')}>
            Login
          </NavLink>
          <NavLink to="/dashboard" className={({ isActive }) => (isActive ? 'navlink navlink--active' : 'navlink')}>
            Dashboard
          </NavLink>
          <NavLink to="/products" className={({ isActive }) => (isActive ? 'navlink navlink--active' : 'navlink')}>
            Products
          </NavLink>
          <NavLink to="/products/add" className={({ isActive }) => (isActive ? 'navlink navlink--active' : 'navlink')}>
            Add Product
          </NavLink>
          <NavLink to="/users" className={({ isActive }) => (isActive ? 'navlink navlink--active' : 'navlink')}>
            Users
          </NavLink>
          <NavLink to="/roles" className={({ isActive }) => (isActive ? 'navlink navlink--active' : 'navlink')}>
            Roles
          </NavLink>
        </nav>
        <div className="navbar__actions">
          {hasToken ? (
            <button type="button" className="btn btn--ghost btn--sm" onClick={handleLogout}>
              Log out
            </button>
          ) : (
            <Link to="/login" className="btn btn--primary btn--sm">
              Sign in
            </Link>
          )}
        </div>
      </div>
    </header>
  )
}
