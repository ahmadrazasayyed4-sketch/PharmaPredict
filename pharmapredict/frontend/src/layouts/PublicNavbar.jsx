import React, { useState } from 'react'
import { NavLink, Link } from 'react-router-dom'
import { Activity, Menu, X } from 'lucide-react'
import ThemeToggle from '../components/ThemeToggle'
import { useAuth } from '../context/AuthContext'

export default function PublicNavbar() {
  const { user } = useAuth()
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <nav className="public-navbar">
      <Link to="/" className="navbar-brand" onClick={() => setMenuOpen(false)}>
        <div className="brand-icon"><Activity size={18} /></div>
        PharmaPredict
      </Link>

      <div className={`nav-links ${menuOpen ? 'mobile-visible' : ''}`} style={menuOpen ? {
        display: 'flex', flexDirection: 'column', position: 'absolute',
        top: 'var(--navbar-height)', left: 0, right: 0,
        background: 'var(--bg-card)', borderBottom: '1px solid var(--border-color)',
        padding: 'var(--space-4)', boxShadow: 'var(--shadow-md)', zIndex: 'var(--z-dropdown)'
      } : {}}>
        <NavLink to="/" end onClick={() => setMenuOpen(false)}>Home</NavLink>
        <NavLink to="/about" onClick={() => setMenuOpen(false)}>About</NavLink>
        <NavLink to="/features" onClick={() => setMenuOpen(false)}>Features</NavLink>
        <NavLink to="/contact" onClick={() => setMenuOpen(false)}>Contact</NavLink>
      </div>

      <div style={{ flex: 1 }} />

      <div className="navbar-actions">
        <ThemeToggle showLabel />
        {user ? (
          <Link to="/dashboard" className="btn btn-primary btn-sm">Dashboard</Link>
        ) : (
          <>
            <Link to="/login" className="btn btn-secondary btn-sm">Sign In</Link>
            <Link to="/register" className="btn btn-primary btn-sm">Get Started</Link>
          </>
        )}
        <button
          className="navbar-hamburger"
          onClick={() => setMenuOpen(o => !o)}
          aria-label="Toggle menu"
          style={{ display: 'flex' }}
        >
          {menuOpen ? <X size={18} /> : <Menu size={18} />}
        </button>
      </div>
    </nav>
  )
}
