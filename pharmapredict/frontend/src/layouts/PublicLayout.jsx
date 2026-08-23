import React from 'react'
import { Link } from 'react-router-dom'
import { Activity } from 'lucide-react'
import PublicNavbar from './PublicNavbar'

export default function PublicLayout({ children }) {
  return (
    <div className="public-layout">
      <PublicNavbar />
      <main style={{ flex: 1 }}>{children}</main>
      <footer className="footer">
        <div className="footer-grid">
          <div className="footer-brand">
            <div className="logo">
              <Activity size={20} />
              PharmaPredict
            </div>
            <p className="footer-desc">Smart pharmacy inventory management system for modern medical stores.</p>
          </div>
          <div>
            <div className="footer-col-title">Product</div>
            <div className="footer-links">
              <Link to="/features">Features</Link>
              <Link to="/about">About</Link>
              <Link to="/contact">Contact</Link>
            </div>
          </div>
          <div>
            <div className="footer-col-title">Account</div>
            <div className="footer-links">
              <Link to="/login">Sign In</Link>
              <Link to="/register">Register</Link>
              <Link to="/dashboard">Dashboard</Link>
            </div>
          </div>
          <div>
            <div className="footer-col-title">Legal</div>
            <div className="footer-links">
              <a href="#">Privacy Policy</a>
              <a href="#">Terms of Service</a>
            </div>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© 2026 PharmaPredict. All rights reserved.</span>
          <span>Built for modern pharmacy management.</span>
        </div>
      </footer>
    </div>
  )
}
