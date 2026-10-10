import React, { useState, useRef, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Activity, Bell, Search, Settings, LogOut, User, ChevronDown, Menu } from 'lucide-react'
import ThemeToggle from '../components/ThemeToggle'
import { useAuth } from '../context/AuthContext'

export default function DashboardNavbar({ onMenuToggle, alertCount = 0 }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const [search, setSearch] = useState('')
  const dropdownRef = useRef(null)

  useEffect(() => {
    function handleClick(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  const initials = user?.name
    ? user.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()
    : 'U'

  return (
    <nav className="navbar">
      <button className="navbar-hamburger" style={{ display: 'flex' }} onClick={onMenuToggle} aria-label="Toggle sidebar">
        <Menu size={18} />
      </button>

      <Link to="/" className="navbar-brand">
        <div className="brand-icon"><Activity size={18} /></div>
        PharmaPredict
      </Link>

      <div style={{ flex: 1, maxWidth: 360, margin: '0 24px' }}>
        <div className="search-input-wrapper">
          <Search size={15} className="search-icon" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search medicines, suppliers..."
            aria-label="Search"
          />
        </div>
      </div>

      <div style={{ flex: 1 }} />

      <div className="navbar-actions">
        <ThemeToggle showLabel className="theme-btn-visible" />
        <Link to="/dashboard/alerts" className="navbar-icon-btn" title="Alerts" style={{ position: 'relative', textDecoration: 'none', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Bell size={16} />
          {alertCount > 0 && <span className="navbar-badge">{alertCount > 99 ? '99+' : alertCount}</span>}
        </Link>

        <div className="navbar-user-menu" ref={dropdownRef}>
          <div
            style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}
            onClick={() => setDropdownOpen(o => !o)}
          >
            <div className="navbar-avatar">{initials}</div>
            <div className="navbar-user-name-block" style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.2 }}>
              <span style={{ fontSize: 'var(--font-size-sm)', fontWeight: 600, color: 'var(--text-primary)', whiteSpace: 'nowrap' }}>
                {user?.name || 'User'}
              </span>
              <span style={{ fontSize: 'var(--font-size-xs)', color: 'var(--text-muted)' }}>
                {user?.role || 'admin'}
              </span>
            </div>
            <ChevronDown size={14} style={{ color: 'var(--text-muted)' }} />
          </div>

          {dropdownOpen && (
            <div className="user-dropdown">
              <div className="user-dropdown-header">
                <div className="user-name">{user?.name}</div>
                <div className="user-email">{user?.email}</div>
              </div>
              <Link to="/dashboard/settings" className="user-dropdown-item" onClick={() => setDropdownOpen(false)} style={{ textDecoration: 'none' }}>
                <User size={15} /> Profile
              </Link>
              <Link to="/dashboard/settings" className="user-dropdown-item" onClick={() => setDropdownOpen(false)} style={{ textDecoration: 'none' }}>
                <Settings size={15} /> Settings
              </Link>
              <button className="user-dropdown-item danger" onClick={handleLogout}>
                <LogOut size={15} /> Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </nav>
  )
}
