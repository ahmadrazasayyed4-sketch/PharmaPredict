import React from 'react'
import { X, Printer } from 'lucide-react'
import StatusBadge from '../../../components/StatusBadge'

export default function ViewSaleModal({ sale, onClose }) {
  const handlePrint = () => window.print()

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal animate-scale-in" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <span className="modal-title">Invoice #{sale.invoiceNumber}</span>
          <div style={{ display: 'flex', gap: 8 }}>
            <button className="btn btn-secondary btn-sm" onClick={handlePrint}><Printer size={14} /> Print</button>
            <button className="modal-close" onClick={onClose}><X size={16} /></button>
          </div>
        </div>
        <div className="modal-body">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 20 }}>
            <div>
              <div style={{ fontSize: 'var(--font-size-xs)', color: 'var(--text-muted)', marginBottom: 4 }}>CUSTOMER</div>
              <div style={{ fontWeight: 600 }}>{sale.customer?.name || 'Walk-in Customer'}</div>
              {sale.customer?.phone && <div style={{ color: 'var(--text-secondary)', fontSize: 'var(--font-size-sm)' }}>{sale.customer.phone}</div>}
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: 'var(--font-size-xs)', color: 'var(--text-muted)', marginBottom: 4 }}>DATE</div>
              <div style={{ fontWeight: 500 }}>{new Date(sale.date).toLocaleDateString()}</div>
              <StatusBadge status={sale.paymentStatus} />
            </div>
          </div>

          <div className="table-scroll-wrapper" style={{ border: '1px solid var(--border-color)', borderRadius: 'var(--border-radius)' }}>
            <table>
              <thead>
                <tr>
                  <th>Medicine</th>
                  <th>Qty</th>
                  <th>Price</th>
                  <th>Subtotal</th>
                </tr>
              </thead>
              <tbody>
                {(sale.medicines || []).map((item, i) => (
                  <tr key={i}>
                    <td>{item.medicine?.name || item.medicineName || '—'}</td>
                    <td>{item.quantity}</td>
                    <td>₹{item.sellingPrice?.toFixed(2)}</td>
                    <td style={{ fontWeight: 600 }}>₹{(item.quantity * item.sellingPrice).toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 16 }}>
            <div style={{ textAlign: 'right' }}>
              <div style={{ color: 'var(--text-muted)', fontSize: 'var(--font-size-sm)' }}>Total Amount</div>
              <div style={{ fontSize: 'var(--font-size-3xl)', fontWeight: 700, color: 'var(--color-success)' }}>₹{sale.totalAmount?.toLocaleString()}</div>
            </div>
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  )
}
