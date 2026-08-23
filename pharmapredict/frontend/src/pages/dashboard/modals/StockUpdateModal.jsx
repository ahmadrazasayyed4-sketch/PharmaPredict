import React, { useState } from 'react'
import { X } from 'lucide-react'
import { medicineService } from '../../../services/api'
import { useToast } from '../../../context/ToastContext'

export default function StockUpdateModal({ medicine, onClose, onSaved }) {
  const toast = useToast()
  const [quantity, setQuantity] = useState('')
  const [type, setType] = useState('add')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!quantity || isNaN(quantity) || Number(quantity) <= 0) { setError('Enter a valid quantity'); return }
    const newQty = type === 'add'
      ? medicine.quantity + Number(quantity)
      : medicine.quantity - Number(quantity)
    if (newQty < 0) { setError('Stock cannot go below 0'); return }
    setLoading(true)
    try {
      await medicineService.updateStock(medicine._id, { quantity: newQty })
      toast.success('Stock updated successfully')
      onSaved()
    } catch {
      toast.error('Failed to update stock')
    } finally { setLoading(false) }
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal modal-sm animate-scale-in" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <span className="modal-title">Update Stock</span>
          <button className="modal-close" onClick={onClose}><X size={16} /></button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            <div style={{ background: 'var(--bg-secondary)', borderRadius: 'var(--border-radius)', padding: '12px 16px', marginBottom: 16 }}>
              <div style={{ fontWeight: 600 }}>{medicine.name}</div>
              <div style={{ color: 'var(--text-muted)', fontSize: 'var(--font-size-sm)', marginTop: 2 }}>
                Current stock: <strong style={{ color: 'var(--text-primary)' }}>{medicine.quantity}</strong> units
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Action <span className="required">*</span></label>
              <div style={{ display: 'flex', gap: 8 }}>
                <button type="button" className={`btn ${type === 'add' ? 'btn-success' : 'btn-secondary'}`} style={{ flex: 1 }} onClick={() => setType('add')}>Add Stock</button>
                <button type="button" className={`btn ${type === 'remove' ? 'btn-danger' : 'btn-secondary'}`} style={{ flex: 1 }} onClick={() => setType('remove')}>Remove Stock</button>
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Quantity <span className="required">*</span></label>
              <input type="number" className={`form-control ${error ? 'is-invalid' : ''}`} value={quantity} onChange={e => { setQuantity(e.target.value); setError('') }} min="1" placeholder="Enter quantity" />
              {error && <span className="form-error">{error}</span>}
            </div>
            {quantity && !isNaN(quantity) && (
              <div style={{ background: 'var(--bg-secondary)', borderRadius: 'var(--border-radius)', padding: '10px 16px', fontSize: 'var(--font-size-sm)' }}>
                New quantity: <strong style={{ color: type === 'add' ? 'var(--color-success)' : 'var(--color-danger)' }}>
                  {type === 'add' ? medicine.quantity + Number(quantity) : Math.max(0, medicine.quantity - Number(quantity))} units
                </strong>
              </div>
            )}
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? <span className="spinner spinner-sm spinner-inline" /> : null}
              Update Stock
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
