import { useEffect, useMemo, useState } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import Toast from './components/Toast'
import ProtectedRoute from './components/ProtectedRoute'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Products from './pages/Products'
import AddProduct from './pages/AddProduct'
import ProductDetails from './pages/ProductDetails'
import Users from './pages/Users'
import Roles from './pages/Roles'
import MainLayout from './layouts/MainLayout'
import { AppContext } from './utils/appContext'
import { getToken } from './services/api'

const THEME_KEY = 'pms_theme'

function Shell() {
  const [theme, setTheme] = useState(localStorage.getItem(THEME_KEY) || 'dark')
  const [toasts, setToasts] = useState([])

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    localStorage.setItem(THEME_KEY, theme)
  }, [theme])

  const toast = (message, type = 'info') => {
    const id = `${Date.now()}-${Math.random().toString(16).slice(2)}`
    setToasts((prev) => [...prev, { id, message, type }])
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id))
    }, 3200)
  }

  const contextValue = useMemo(() => ({ theme, setTheme, toast }), [theme])

  return (
    <AppContext.Provider value={contextValue}>
      <Routes>
        <Route path="/" element={<Navigate to={getToken() ? '/dashboard' : '/login'} replace />} />
        <Route path="/login" element={getToken() ? <Navigate to="/dashboard" replace /> : <Login />} />
        <Route
          element={
            <ProtectedRoute>
              <MainLayout />
            </ProtectedRoute>
          }
        >
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/products" element={<Products />} />
          <Route path="/products/new" element={<AddProduct />} />
          <Route path="/products/add" element={<Navigate to="/products/new" replace />} />
          <Route path="/products/:id" element={<ProductDetails />} />
          <Route path="/users" element={<Users />} />
          <Route path="/roles" element={<Roles />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <Toast toasts={toasts} onClose={(id) => setToasts((prev) => prev.filter((x) => x.id !== id))} />
    </AppContext.Provider>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <Shell />
    </BrowserRouter>
  )
}
