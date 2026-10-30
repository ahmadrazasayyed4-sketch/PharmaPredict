import React, { useState, useEffect } from 'react'
import { X, Plus, Trash2 } from 'lucide-react'
import { saleService, medicineService } from '../../../services/api'
import { useToast } from '../../../context/ToastContext'

const EMPTY_ITEM = { medicine: '', medicineName: '', quantity: 1, sellingPrice: 0, subtotal: 0, maxQty: 0, isExpired: false }

export default function SaleModal({ onClose, onSaved }) {
  const toast = useToast()
  const [medicines, setMedicines] = useState([])
  const [items, setItems] = useState([{ ...EMPTY_ITEM }])
  const [customer, setCustomer] = useState({ name: '', phone: '', email: '' })
  const [paymentStatus, setPaymentStatus] = useState('Paid')
  const [saleDate, setSaleDate] = useState(() => new Date().toISOString().split('T')[0])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    medicineService.getAll({ limit: 500 }).then(res => {
      const meds = res.data.medicines || res.data || []
      // Filter out any medicines with no name as a safety measure
      setMedicines(meds.filter(m => m.name || m.genericName))
    }).catch(() => {})
  }, [])

  const selectMedicine = (idx, medId) => {
    const med = medicines.find(m => m._id === medId)
    if (!med) return
    const today = new Date()
    const expiry = new Date(med.expiryDate)
    setItems(prev => prev.map((it, i) => i !== idx ? it : {
      ...it,
      medicine: medId,
      medicineName: med.name,
      sellingPrice: med.sellingPrice,
      maxQty: med.quantity,
      isExpired: expiry <= today,
      subtotal: 1 * med.sellingPrice,
      quantity: 1,
    }))
  }

  const updateItem = (idx, field, value) => {
    setItems(prev => prev.map((it, i) => {
      if (i !== idx) return it
      const updated = { ...it, [field]: value }
      if (field === 'quantity' || field === 'sellingPrice') {
        updated.subtotal = Number(updated.quantity) * Number(updated.sellingPrice)
      }
      return updated
    }))
  }

  const addItem = () => setItems(prev => [...prev, { ...EMPTY_ITEM }])
  const removeItem = (idx) => setItems(prev => prev.filter((_, i) => i !== idx))

  const total = items.reduce((sum, it) => sum + (it.subtotal || 0), 0)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    for (const it of items) {
      if (!it.medicine) { setError('Select a medicine for all items'); return }
      if (it.isExpired) { setError(`Cannot sell expired medicine: ${it.medicineName}`); return }
      if (it.quantity > it.maxQty) { setError(`Not enough stock for ${it.medicineName}. Available: ${it.maxQty}`); return }
      if (it.quantity <= 0) { setError('Quantity must be at least 1'); return }
    }

    setLoading(true)
    try {
      await saleService.create({
        customer,
        medicines: items.map(it => ({ medicine: it.medicine, quantity: Number(it.quantity), sellingPrice: Number(it.sellingPrice) })),
        totalAmount: total,
        paymentStatus,
      })
      toast.success('Sale recorded successfully')
      onSaved()
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create sale')
    } finally { setLoading(false) }
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal modal-lg animate-scale-in" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <span className="modal-title">New Sale</span>
          <button className="modal-close" onClick={onClose}><X size={16} /></button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            {error && <div className="alert alert-danger">{error}</div>}

            {/* Customer */}
            <div style={{ marginBottom: 20 }}>
              <div style={{ fontWeight: 600, marginBottom: 12, color: 'var(--text-primary)' }}>Customer Information</div>
              <div className="form-row-3">
                <div className="form-group">
                  <label className="form-label">Name</label>
                  <input className="form-control" placeholder="Customer name" value={customer.name} onChange={e => setCustomer(c => ({ ...c, name: e.target.value }))} />
                </div>
                <div className="form-group">
                  <label className="form-label">Phone</label>
                  <input className="form-control" placeholder="Phone number" value={customer.phone} onChange={e => setCustomer(c => ({ ...c, phone: e.target.value }))} />
                </div>
                <div className="form-group">
                  <label className="form-label">Payment Status</label>
                  <select className="form-control" value={paymentStatus} onChange={e => setPaymentStatus(e.target.value)}>
                    {['Paid','Pending','Partial'].map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Sale Date</label>
                  <input
                    type="date"
                    className="form-control"
                    value={saleDate}
                    onChange={e => setSaleDate(e.target.value)}
                    max={new Date().toISOString().split('T')[0]}
                  />
                </div>
              </div>
            </div>

            {/* Items */}
            <div style={{ fontWeight: 600, marginBottom: 12 }}>Medicines</div>
            {items.map((item, idx) => (
              <div key={idx} style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr auto', gap: 8, alignItems: 'flex-end', marginBottom: 8 }}>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  {idx === 0 && <label className="form-label">Medicine</label>}
                  <select className="form-control" value={item.medicine} onChange={e => selectMedicine(idx, e.target.value)}>
                    <option value="">Select medicine</option>
                    {medicines.map(m => (
                      <option key={m._id} value={m._id}>
                        {m.name || m.genericName || 'Unknown Medicine'} — {m.category} (Stock: {m.quantity})
                      </option>
                    ))}
                  </select>
                  {item.isExpired && <span className="form-error">Expired — cannot sell</span>}
                </div>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  {idx === 0 && <label className="form-label">Qty</label>}
                  <input type="number" className="form-control" min="1" max={item.maxQty} value={item.quantity}
                    onChange={e => updateItem(idx, 'quantity', e.target.value)} />
                </div>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  {idx === 0 && <label className="form-label">Price (₹)</label>}
                  <input type="number" className="form-control" value={item.sellingPrice}
                    onChange={e => updateItem(idx, 'sellingPrice', e.target.value)} step="0.01" />
                </div>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  {idx === 0 && <label className="form-label">Subtotal</label>}
                  <input className="form-control" value={`₹${(item.subtotal || 0).toFixed(2)}`} readOnly style={{ background: 'var(--bg-secondary)' }} />
                </div>
                <div style={{ paddingBottom: 0 }}>
                  {idx === 0 && <div style={{ height: 21 }} />}
                  <button type="button" className="btn btn-danger btn-sm" onClick={() => removeItem(idx)} disabled={items.length === 1}>
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            ))}
            <button type="button" className="btn btn-secondary btn-sm" onClick={addItem}>
              <Plus size={14} /> Add Item
            </button>

            {/* Total */}
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 20, padding: '16px', background: 'var(--bg-secondary)', borderRadius: 'var(--border-radius-lg)' }}>
              <div style={{ textAlign: 'right' }}>
                <div style={{ color: 'var(--text-muted)', fontSize: 'var(--font-size-sm)' }}>Total Amount</div>
                <div style={{ fontSize: 'var(--font-size-3xl)', fontWeight: 700, color: 'var(--color-success)' }}>₹{total.toFixed(2)}</div>
              </div>
            </div>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? <span className="spinner spinner-sm spinner-inline" /> : null}
              Complete Sale
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
