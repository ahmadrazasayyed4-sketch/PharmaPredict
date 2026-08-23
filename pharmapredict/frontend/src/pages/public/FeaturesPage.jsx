import React from 'react'
import { Link } from 'react-router-dom'
import {
  Pill, Package, AlertTriangle, Bell, Truck, ShoppingCart,
  ShoppingBag, FileText, BarChart2, ArrowRight, Check
} from 'lucide-react'
import PublicLayout from '../../layouts/PublicLayout'

const FEATURES = [
  {
    icon: Pill, color: '#2563eb',
    title: 'Medicine Management',
    desc: 'Maintain a comprehensive database of all medicines with batch numbers, generic names, manufacturers, pricing and full lifecycle tracking.',
    points: ['Medicine catalogue with full details', 'Batch number tracking', 'Purchase & selling price management', 'Category-wise organisation'],
  },
  {
    icon: Package, color: '#0891b2',
    title: 'Inventory Management',
    desc: 'Monitor real-time stock levels and maintain accurate counts across your entire medicine inventory.',
    points: ['Real-time stock visibility', 'Minimum stock level configuration', 'Stock status tracking', 'Last updated timestamps'],
  },
  {
    icon: AlertTriangle, color: '#d97706',
    title: 'Expiry Tracking',
    desc: 'Never miss an expiry date again. Track expired and soon-to-expire medicines before they become a compliance issue.',
    points: ['Manufacturing & expiry date records', 'Expiring soon alerts', 'Expired medicine flags', 'Batch-level expiry visibility'],
  },
  {
    icon: Bell, color: '#dc2626',
    title: 'Low Stock Alerts',
    desc: 'Automatically identify medicines that have fallen below your minimum stock threshold so you can reorder in time.',
    points: ['Configurable minimum stock levels', 'Low stock notifications', 'Out-of-stock detection', 'Alert management dashboard'],
  },
  {
    icon: Truck, color: '#7c3aed',
    title: 'Supplier Management',
    desc: 'Centralise all your supplier information and maintain strong procurement relationships from one place.',
    points: ['Complete supplier profiles', 'GST number tracking', 'Contact information management', 'Purchase history per supplier'],
  },
  {
    icon: ShoppingCart, color: '#16a34a',
    title: 'Sales Management',
    desc: 'Record every sale transaction, generate invoices, and ensure stock is updated automatically when a sale is completed.',
    points: ['Point-of-sale transaction recording', 'Automatic stock deduction', 'Invoice generation', 'Payment status tracking'],
  },
  {
    icon: ShoppingBag, color: '#0891b2',
    title: 'Purchase Management',
    desc: 'Track all medicine purchases from suppliers with automatic stock updates on purchase completion.',
    points: ['Supplier-linked purchase records', 'Automatic stock increment', 'Batch and expiry on purchase', 'Total cost calculation'],
  },
  {
    icon: FileText, color: '#374151',
    title: 'Reports',
    desc: 'Generate business-critical reports and export data for analysis, audits, and business planning.',
    points: ['Inventory reports', 'Sales & purchase reports', 'Expiry reports', 'CSV & PDF export'],
  },
  {
    icon: BarChart2, color: '#2563eb',
    title: 'Dashboard Analytics',
    desc: 'Get a clear overview of your pharmacy key metrics with real-time charts and summary statistics.',
    points: ['Sales overview charts', 'Stock level visualisation', 'Category distribution', 'Expiry status charts'],
  },
]

export default function FeaturesPage() {
  return (
    <PublicLayout>
      <section className="section" style={{ background: 'var(--bg-secondary)' }}>
        <div className="section-container section-center">
          <span className="section-tag">Features</span>
          <h1 className="section-title">Everything you need to run your pharmacy</h1>
          <p className="section-desc" style={{ margin: '0 auto' }}>
            PharmaPredict covers every core operation of pharmacy inventory management — no third-party integrations needed for the essentials.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="section-container">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 32 }}>
            {FEATURES.map((f, i) => (
              <div key={f.title} className="card" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 40, alignItems: 'start' }}>
                <div style={{ order: i % 2 === 1 ? 2 : 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
                    <div style={{ width: 48, height: 48, borderRadius: 12, background: `${f.color}18`, color: f.color, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      <f.icon size={22} />
                    </div>
                    <h3 style={{ fontSize: 'var(--font-size-xl)', fontWeight: 700 }}>{f.title}</h3>
                  </div>
                  <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--text-secondary)', lineHeight: 1.7, marginBottom: 20 }}>{f.desc}</p>
                </div>
                <div style={{ order: i % 2 === 1 ? 1 : 2, background: 'var(--bg-secondary)', borderRadius: 'var(--border-radius-lg)', padding: 24 }}>
                  {f.points.map(p => (
                    <div key={p} style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
                      <div style={{ width: 22, height: 22, borderRadius: 6, background: `${f.color}18`, color: f.color, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                        <Check size={12} />
                      </div>
                      <span style={{ fontSize: 'var(--font-size-sm)', color: 'var(--text-secondary)' }}>{p}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div style={{ textAlign: 'center', marginTop: 48 }}>
            <p style={{ color: 'var(--text-secondary)', marginBottom: 20 }}>
              Ready to put these features to work for your pharmacy?
            </p>
            <Link to="/register" className="btn btn-primary btn-lg">
              Get Started Free <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>
    </PublicLayout>
  )
}

