import React from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight, Activity, Package, Bell, TrendingUp,
  Shield, Users, FileText, CheckCircle, Pill, Truck, ShoppingCart
} from 'lucide-react'
import PublicLayout from '../../layouts/PublicLayout'

const FEATURES = [
  { icon: Pill, title: 'Medicine Management', desc: 'Maintain complete records of all medicines with batch numbers, pricing, and specifications.', color: '#2563eb' },
  { icon: Package, title: 'Inventory Control', desc: 'Monitor real-time stock levels and get instant visibility into your entire inventory.', color: '#0891b2' },
  { icon: Bell, title: 'Smart Alerts', desc: 'Automated alerts for low stock, expiring medicines, and out-of-stock situations.', color: '#d97706' },
  { icon: TrendingUp, title: 'Sales Tracking', desc: 'Record and analyse all sales transactions with detailed reports and insights.', color: '#16a34a' },
  { icon: Truck, title: 'Supplier Management', desc: 'Manage supplier relationships, contacts, and purchase histories in one place.', color: '#7c3aed' },
  { icon: FileText, title: 'Reports & Analytics', desc: 'Generate comprehensive inventory, sales, expiry, and supplier reports.', color: '#dc2626' },
]

export default function HomePage() {
  return (
    <PublicLayout>
      {/* Hero */}
      <section className="hero-section">
        <div className="hero-content">
          <div className="hero-text animate-fade-in">
            <div className="hero-tag">
              <Activity size={12} /> Pharmacy Management Platform
            </div>
            <h1 className="hero-title">
              Smart Pharmacy<br />
              <span className="highlight">Inventory Management</span>
            </h1>
            <p className="hero-subtitle">
              Manage medicines, monitor stock levels, track expiry dates, manage suppliers and streamline pharmacy operations from one centralized platform.
            </p>
            <div className="hero-actions">
              <Link to="/register" className="btn btn-primary btn-lg">
                Get Started <ArrowRight size={16} />
              </Link>
              <Link to="/features" className="btn btn-outline btn-lg">
                Explore Features
              </Link>
            </div>
            <div className="hero-stats">
              <div className="hero-stat-item">
                <div className="hero-stat-value">500+</div>
                <div className="hero-stat-label">Medicines Tracked</div>
              </div>
              <div className="hero-stat-item">
                <div className="hero-stat-value">99.9%</div>
                <div className="hero-stat-label">Uptime Reliability</div>
              </div>
              <div className="hero-stat-item">
                <div className="hero-stat-value">AI-Ready</div>
                <div className="hero-stat-label">Future Forecasting</div>
              </div>
            </div>
          </div>

          <div className="hero-visual">
            <div className="hero-card">
              <div className="hero-card-row">
                <div className="hero-card-icon" style={{ background: 'var(--color-success-light)', color: 'var(--color-success)' }}>
                  <Package size={16} />
                </div>
                <div className="hero-card-info">
                  <div className="hero-card-label">Total Medicines</div>
                  <div className="hero-card-value">248 Active</div>
                </div>
                <span className="badge badge-success">In Stock</span>
              </div>
              <div style={{ height: 6, background: 'var(--bg-tertiary)', borderRadius: 99, marginTop: 8 }}>
                <div style={{ width: '78%', height: '100%', background: 'var(--color-success)', borderRadius: 99 }} />
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 'var(--font-size-xs)', color: 'var(--text-muted)', marginTop: 4 }}>
                <span>Stock level: 78%</span><span>Min: 20%</span>
              </div>
            </div>

            <div className="hero-card">
              <div className="hero-card-row">
                <div className="hero-card-icon" style={{ background: 'var(--color-danger-light)', color: 'var(--color-danger)' }}>
                  <Bell size={16} />
                </div>
                <div className="hero-card-info">
                  <div className="hero-card-label">Active Alerts</div>
                  <div className="hero-card-value">12 require attention</div>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
                <span className="badge badge-danger">3 Expired</span>
                <span className="badge badge-warning">9 Low Stock</span>
              </div>
            </div>

            <div className="hero-card">
              <div className="hero-card-row">
                <div className="hero-card-icon" style={{ background: 'var(--color-primary-50)', color: 'var(--color-primary)' }}>
                  <ShoppingCart size={16} />
                </div>
                <div className="hero-card-info">
                  <div className="hero-card-label">Today's Sales</div>
                  <div className="hero-card-value">₹24,580</div>
                </div>
                <span className="badge badge-primary">+12%</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="section section-gray">
        <div className="section-container section-center">
          <span className="section-tag">Features</span>
          <h2 className="section-title">Everything your pharmacy needs</h2>
          <p className="section-desc">
            PharmaPredict brings all your pharmacy operations together — from stock management to supplier coordination — in one clean, professional interface.
          </p>
          <div className="features-grid">
            {FEATURES.map(f => (
              <div key={f.title} className="feature-card">
                <div className="feature-icon" style={{ background: `${f.color}18`, color: f.color }}>
                  <f.icon size={22} />
                </div>
                <div className="feature-title">{f.title}</div>
                <div className="feature-desc">{f.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Why */}
      <section className="section">
        <div className="section-container">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 60, alignItems: 'center' }}>
            <div>
              <span className="section-tag">Why PharmaPredict</span>
              <h2 className="section-title" style={{ marginBottom: 'var(--space-5)' }}>
                Stop losing money on expired or out-of-stock medicines
              </h2>
              <p style={{ color: 'var(--text-secondary)', lineHeight: '1.7', marginBottom: 'var(--space-6)', fontSize: 'var(--font-size-base)' }}>
                Manual inventory management leads to stock shortages, overstocking, and expired medicines that eat into your profits. PharmaPredict automates the hard parts so you can focus on your patients.
              </p>
              {[
                'Real-time stock monitoring with low stock alerts',
                'Automatic expiry date tracking and notifications',
                'Complete purchase and sales transaction history',
                'AI-ready architecture for future intelligent forecasting',
              ].map(item => (
                <div key={item} style={{ display: 'flex', alignItems: 'flex-start', gap: 10, marginBottom: 12 }}>
                  <CheckCircle size={18} color="var(--color-success)" style={{ flexShrink: 0, marginTop: 1 }} />
                  <span style={{ fontSize: 'var(--font-size-sm)', color: 'var(--text-secondary)' }}>{item}</span>
                </div>
              ))}
              <div style={{ marginTop: 'var(--space-6)' }}>
                <Link to="/register" className="btn btn-primary">Start managing today <ArrowRight size={15} /></Link>
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              {[
                { icon: Shield, label: 'Secure & Reliable', color: '#2563eb' },
                { icon: Package, label: 'Smart Inventory', color: '#0891b2' },
                { icon: Bell, label: 'Proactive Alerts', color: '#d97706' },
                { icon: Users, label: 'Multi-user Ready', color: '#16a34a' },
              ].map(item => (
                <div key={item.label} className="card" style={{ textAlign: 'center', padding: 24 }}>
                  <div style={{ width: 48, height: 48, borderRadius: 12, background: `${item.color}18`, color: item.color, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 12px' }}>
                    <item.icon size={22} />
                  </div>
                  <div style={{ fontWeight: 600, fontSize: 'var(--font-size-sm)', color: 'var(--text-primary)' }}>{item.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="section" style={{ background: 'linear-gradient(135deg, var(--color-primary) 0%, var(--color-secondary) 100%)', padding: '80px 32px', textAlign: 'center' }}>
        <div className="section-container">
          <h2 style={{ fontSize: 'var(--font-size-4xl)', fontWeight: 700, color: 'white', marginBottom: 16 }}>
            Ready to modernize your pharmacy?
          </h2>
          <p style={{ color: 'rgba(255,255,255,0.85)', fontSize: 'var(--font-size-lg)', marginBottom: 32, maxWidth: 500, margin: '0 auto 32px' }}>
            Join pharmacies already using PharmaPredict to manage inventory smarter.
          </p>
          <Link to="/register" className="btn btn-lg" style={{ background: 'white', color: 'var(--color-primary)', borderColor: 'white', fontWeight: 600 }}>
            Get Started Free <ArrowRight size={16} />
          </Link>
        </div>
      </section>
    </PublicLayout>
  )
}
