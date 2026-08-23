import React from 'react'
import { Link } from 'react-router-dom'
import { CheckCircle, AlertTriangle, ArrowRight, Target, Eye, Zap } from 'lucide-react'
import PublicLayout from '../../layouts/PublicLayout'

const PROBLEMS = [
  { title: 'Stock Shortages', desc: 'Manual tracking often leads to medicines running out unexpectedly, disrupting patient care.' },
  { title: 'Overstocking', desc: 'Over-ordering ties up capital and shelf space, often leading to waste when medicines expire.' },
  { title: 'Expired Medicines', desc: 'Without proper expiry tracking, expired medicines risk patient safety and regulatory compliance.' },
  { title: 'Manual Record Keeping', desc: 'Paper-based systems are slow, error-prone, and impossible to analyse at scale.' },
  { title: 'Supplier Coordination', desc: 'Managing multiple suppliers with manual processes creates delays and missed deliveries.' },
  { title: 'Sales Reconciliation', desc: 'Tracking daily sales manually is time-consuming and prone to discrepancies.' },
]

const BENEFITS = [
  'Real-time inventory visibility across all medicines',
  'Automated low-stock and expiry alerts',
  'Digital purchase and sales records',
  'Supplier relationship management',
  'Comprehensive business reports',
  'Role-based access control for staff',
  'Fast search and filtering across all data',
  'AI-ready architecture for future intelligent forecasting',
]

export default function AboutPage() {
  return (
    <PublicLayout>
      {/* Header */}
      <section className="section" style={{ paddingBottom: 40, background: 'var(--bg-secondary)' }}>
        <div className="section-container section-center">
          <span className="section-tag">About Us</span>
          <h1 className="section-title">What is PharmaPredict?</h1>
          <p className="section-desc" style={{ margin: '0 auto' }}>
            PharmaPredict is a professional pharmacy inventory management system designed to help medical stores and pharmacies digitize and streamline their operations — from medicine tracking to supplier management and sales reporting.
          </p>
        </div>
      </section>

      {/* Mission */}
      <section className="section">
        <div className="section-container">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 24, marginBottom: 60 }}>
            {[
              { icon: Target, title: 'Our Mission', desc: 'Empower pharmacies with modern digital tools to reduce waste, improve patient outcomes, and grow their business.', color: '#2563eb' },
              { icon: Eye, title: 'Our Vision', desc: 'A world where every pharmacy — regardless of size — has access to intelligent inventory management tools.', color: '#0891b2' },
              { icon: Zap, title: 'Our Approach', desc: 'Clean, fast, and reliable software built specifically for pharmacy workflows. No bloat, no complexity.', color: '#7c3aed' },
            ].map(item => (
              <div key={item.title} className="card" style={{ textAlign: 'center' }}>
                <div style={{ width: 52, height: 52, borderRadius: 14, background: `${item.color}18`, color: item.color, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
                  <item.icon size={24} />
                </div>
                <h3 style={{ fontSize: 'var(--font-size-lg)', fontWeight: 600, marginBottom: 8 }}>{item.title}</h3>
                <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--text-secondary)', lineHeight: 1.6 }}>{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Problems */}
      <section className="section section-gray">
        <div className="section-container">
          <div className="section-center" style={{ marginBottom: 40 }}>
            <span className="section-tag">The Problem</span>
            <h2 className="section-title">Challenges with manual inventory management</h2>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 20 }}>
            {PROBLEMS.map(p => (
              <div key={p.title} className="card">
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
                  <AlertTriangle size={18} color="var(--color-warning)" style={{ flexShrink: 0, marginTop: 2 }} />
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 'var(--font-size-sm)', marginBottom: 6 }}>{p.title}</div>
                    <div style={{ fontSize: 'var(--font-size-sm)', color: 'var(--text-secondary)', lineHeight: 1.6 }}>{p.desc}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits */}
      <section className="section">
        <div className="section-container">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 60, alignItems: 'center' }}>
            <div>
              <span className="section-tag">The Solution</span>
              <h2 className="section-title" style={{ marginBottom: 16 }}>Benefits of digital inventory management</h2>
              <p style={{ color: 'var(--text-secondary)', lineHeight: 1.7, marginBottom: 24, fontSize: 'var(--font-size-base)' }}>
                Switching to PharmaPredict gives your pharmacy a complete operational upgrade — less manual work, fewer errors, and more confidence in your stock levels.
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {BENEFITS.map(b => (
                  <div key={b} style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
                    <CheckCircle size={16} color="var(--color-success)" style={{ flexShrink: 0, marginTop: 2 }} />
                    <span style={{ fontSize: 'var(--font-size-sm)', color: 'var(--text-secondary)' }}>{b}</span>
                  </div>
                ))}
              </div>
              <div style={{ marginTop: 32 }}>
                <Link to="/register" className="btn btn-primary">Get Started <ArrowRight size={15} /></Link>
              </div>
            </div>
            <div className="card" style={{ padding: 32 }}>
              <h3 style={{ fontSize: 'var(--font-size-xl)', fontWeight: 600, marginBottom: 20 }}>Why pharmacies choose PharmaPredict</h3>
              {[
                ['Reduce expired medicine waste', '94%'],
                ['Faster stock replenishment', '3x'],
                ['Time saved on manual tracking', '8hrs/week'],
                ['Inventory accuracy improvement', '99%'],
              ].map(([label, val]) => (
                <div key={label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0', borderBottom: '1px solid var(--border-color)' }}>
                  <span style={{ fontSize: 'var(--font-size-sm)', color: 'var(--text-secondary)' }}>{label}</span>
                  <span style={{ fontSize: 'var(--font-size-xl)', fontWeight: 700, color: 'var(--color-primary)' }}>{val}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </PublicLayout>
  )
}
