import React from 'react'
import { X } from 'lucide-react'
import StatusBadge from '../../../components/StatusBadge'

function getStatus(med) {
  const today = new Date()
  const expiry = new Date(med.expiryDate)
  const daysLeft = Math.ceil((expiry - today) / (1000 * 60 * 60 * 24))
  if (med.quantity === 0) return 'Out of Stock'
  if (daysLeft <= 0) return 'Expired'
  if (daysLeft <= 90) return 'Expiring Soon'
  if (med.quantity <= med.minimumStock) return 'Low Stock'
  return 'In Stock'
}

function Row({ label, value }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid var(--border-color)' }}>
      <span style={{ fontSize: 'var(--font-size-sm)', color: 'var(--text-muted)', fontWeight: 500 }}>{label}</span>
      <span style={{ fontSize: 'var(--font-size-sm)', fontWeight: 500, color: 'var(--text-primary)', textAlign: 'right', maxWidth: '60%' }}>{value || '—'}</span>
    </div>
  )
}

export default function ViewMedicineModal({ medicine: med, onClose }) {
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal animate-scale-in" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <span className="modal-title">Medicine Details</span>
          <button className="modal-close" onClick={onClose}><X size={16} /></button>
        </div>
        <div className="modal-body">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20, padding: '16px', background: 'var(--bg-secondary)', borderRadius: 'var(--border-radius-lg)' }}>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 'var(--font-size-xl)', fontWeight: 700 }}>{med.name}</div>
              <div style={{ color: 'var(--text-muted)', fontSize: 'var(--font-size-sm)' }}>{med.genericName}</div>
            </div>
            <StatusBadge status={getStatus(med)} />
          </div>
          <Row label="Category" value={med.category} />
          <Row label="Manufacturer" value={med.manufacturer} />
          <Row label="Batch Number" value={med.batchNumber} />
          <Row label="Quantity" value={med.quantity} />
          <Row label="Minimum Stock" value={med.minimumStock} />
          <Row label="Purchase Price" value={`₹${med.purchasePrice?.toFixed(2)}`} />
          <Row label="Selling Price" value={`₹${med.sellingPrice?.toFixed(2)}`} />
          <Row label="Manufacturing Date" value={med.manufacturingDate ? new Date(med.manufacturingDate).toLocaleDateString() : null} />
          <Row label="Expiry Date" value={med.expiryDate ? new Date(med.expiryDate).toLocaleDateString() : null} />
          <Row label="Supplier" value={med.supplier?.name || med.supplier} />
          {med.description && <div style={{ marginTop: 16 }}>
            <div style={{ fontSize: 'var(--font-size-xs)', color: 'var(--text-muted)', marginBottom: 6, fontWeight: 500 }}>DESCRIPTION</div>
            <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--text-secondary)', lineHeight: 1.6 }}>{med.description}</p>
          </div>}
        </div>
        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  )
}
