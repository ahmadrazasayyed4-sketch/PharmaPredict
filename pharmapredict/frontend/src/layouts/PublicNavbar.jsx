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
        <span>PharmaPredict</span>
      </Link>

      {/* Desktop nav links — hidden on mobile via CSS */}
      <div className="nav-links desktop-nav">
        <NavLink to="/" end>Home</NavLink>
        <NavLink to="/about">About</NavLink>
        <NavLink to="/features">Features</NavLink>
        <NavLink to="/contact">Contact</NavLink>
      </div>

      <div style={{ flex: 1 }} />

      <div className="navbar-actions">
        <ThemeToggle showLabel className="theme-btn-visible" />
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
          aria-expanded={menuOpen}
        >
          {menuOpen ? <X size={18} /> : <Menu size={18} />}
        </button>
      </div>

      {/* Mobile dropdown menu */}
      {menuOpen && (
        <div className="mobile-nav-menu">
          <NavLink to="/" end onClick={() => setMenuOpen(false)}>Home</NavLink>
          <NavLink to="/about" onClick={() => setMenuOpen(false)}>About</NavLink>
          <NavLink to="/features" onClick={() => setMenuOpen(false)}>Features</NavLink>
          <NavLink to="/contact" onClick={() => setMenuOpen(false)}>Contact</NavLink>
          {!user && (
            <div className="mobile-nav-auth">
              <Link to="/login" className="btn btn-secondary btn-sm w-full" onClick={() => setMenuOpen(false)}>Sign In</Link>
              <Link to="/register" className="btn btn-primary btn-sm w-full" onClick={() => setMenuOpen(false)}>Get Started</Link>
            </div>
          )}
        </div>
      )}
    </nav>
  )
}
