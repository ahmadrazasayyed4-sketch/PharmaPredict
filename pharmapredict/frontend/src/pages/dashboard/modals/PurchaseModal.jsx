import React, { useState, useEffect } from 'react'
import { X, Plus, Trash2 } from 'lucide-react'
import { purchaseService, medicineService, supplierService } from '../../../services/api'
import { useToast } from '../../../context/ToastContext'

const EMPTY_ITEM = { medicine: '', quantity: 1, purchasePrice: 0, batchNumber: '', expiryDate: '', subtotal: 0 }

export default function PurchaseModal({ onClose, onSaved }) {
  const toast = useToast()
  const [medicines, setMedicines] = useState([])
  const [suppliers, setSuppliers] = useState([])
  const [supplier, setSupplier] = useState('')
  const [purchaseDate, setPurchaseDate] = useState(new Date().toISOString().slice(0, 10))
  const [paymentStatus, setPaymentStatus] = useState('Paid')
  const [items, setItems] = useState([{ ...EMPTY_ITEM }])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    medicineService.getAll({ limit: 500 }).then(res => setMedicines(res.data.medicines || res.data)).catch(() => {})
    supplierService.getAll({ limit: 100 }).then(res => setSuppliers(res.data.suppliers || res.data)).catch(() => {})
  }, [])

  const selectMedicine = (idx, medId) => {
    const med = medicines.find(m => m._id === medId)
    setItems(prev => prev.map((it, i) => i !== idx ? it : {
      ...it,
      medicine: medId,
      purchasePrice: med?.purchasePrice || 0,
      batchNumber: med?.batchNumber || '',
      expiryDate: med?.expiryDate ? med.expiryDate.slice(0, 10) : '',
      subtotal: 1 * (med?.purchasePrice || 0),
    }))
  }

  const updateItem = (idx, field, value) => {
    setItems(prev => prev.map((it, i) => {
      if (i !== idx) return it
      const updated = { ...it, [field]: value }
      if (field === 'quantity' || field === 'purchasePrice') {
        updated.subtotal = Number(updated.quantity) * Number(updated.purchasePrice)
      }
      return updated
    }))
  }

  const total = items.reduce((s, it) => s + (it.subtotal || 0), 0)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (!supplier) { setError('Select a supplier'); return }
    for (const it of items) {
      if (!it.medicine) { setError('Select a medicine for all items'); return }
      if (it.quantity <= 0) { setError('Quantity must be at least 1'); return }
    }
    setLoading(true)
    try {
      await purchaseService.create({
        supplier,
        medicines: items.map(it => ({ medicine: it.medicine, quantity: Number(it.quantity), purchasePrice: Number(it.purchasePrice), batchNumber: it.batchNumber, expiryDate: it.expiryDate })),
        totalAmount: total,
        purchaseDate,
        paymentStatus,
      })
      toast.success('Purchase recorded and stock updated')
      onSaved()
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to record purchase')
    } finally { setLoading(false) }
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal modal-lg animate-scale-in" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <span className="modal-title">Record Purchase</span>
          <button className="modal-close" onClick={onClose}><X size={16} /></button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            {error && <div className="alert alert-danger">{error}</div>}
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Supplier <span className="required">*</span></label>
                <select className="form-control" value={supplier} onChange={e => setSupplier(e.target.value)}>
                  <option value="">Select supplier</option>
                  {suppliers.map(s => <option key={s._id} value={s._id}>{s.name} — {s.companyName}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Purchase Date</label>
                <input type="date" className="form-control" value={purchaseDate} onChange={e => setPurchaseDate(e.target.value)} />
              </div>
              <div className="form-group">
                <label className="form-label">Payment Status</label>
                <select className="form-control" value={paymentStatus} onChange={e => setPaymentStatus(e.target.value)}>
                  {['Paid','Pending','Partial'].map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
            </div>

            <div style={{ fontWeight: 600, marginBottom: 12 }}>Medicines</div>
            {items.map((item, idx) => (
              <div key={idx} style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr 1fr auto', gap: 8, alignItems: 'flex-end', marginBottom: 8 }}>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  {idx === 0 && <label className="form-label">Medicine</label>}
                  <select className="form-control" value={item.medicine} onChange={e => selectMedicine(idx, e.target.value)}>
                    <option value="">Select medicine</option>
                    {medicines.map(m => <option key={m._id} value={m._id}>{m.name}</option>)}
                  </select>
                </div>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  {idx === 0 && <label className="form-label">Qty</label>}
                  <input type="number" className="form-control" min="1" value={item.quantity} onChange={e => updateItem(idx, 'quantity', e.target.value)} />
                </div>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  {idx === 0 && <label className="form-label">Price (₹)</label>}
                  <input type="number" className="form-control" value={item.purchasePrice} onChange={e => updateItem(idx, 'purchasePrice', e.target.value)} step="0.01" />
                </div>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  {idx === 0 && <label className="form-label">Batch No.</label>}
                  <input className="form-control" value={item.batchNumber} onChange={e => updateItem(idx, 'batchNumber', e.target.value)} placeholder="Batch #" />
                </div>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  {idx === 0 && <label className="form-label">Expiry</label>}
                  <input type="date" className="form-control" value={item.expiryDate} onChange={e => updateItem(idx, 'expiryDate', e.target.value)} />
                </div>
                <div>
                  {idx === 0 && <div style={{ height: 21 }} />}
                  <button type="button" className="btn btn-danger btn-sm" onClick={() => setItems(p => p.filter((_, i) => i !== idx))} disabled={items.length === 1}>
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            ))}
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => setItems(p => [...p, { ...EMPTY_ITEM }])}>
              <Plus size={14} /> Add Item
            </button>

            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 20, padding: '16px', background: 'var(--bg-secondary)', borderRadius: 'var(--border-radius-lg)' }}>
              <div style={{ textAlign: 'right' }}>
                <div style={{ color: 'var(--text-muted)', fontSize: 'var(--font-size-sm)' }}>Total Cost</div>
                <div style={{ fontSize: 'var(--font-size-3xl)', fontWeight: 700 }}>₹{total.toFixed(2)}</div>
              </div>
            </div>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? <span className="spinner spinner-sm spinner-inline" /> : null}
              Record Purchase
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
