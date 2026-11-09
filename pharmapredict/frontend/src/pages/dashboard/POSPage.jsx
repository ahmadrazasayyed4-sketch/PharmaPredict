import React, { useState, useEffect, useRef } from 'react'
import { Search, Plus, Minus, Trash2, ShoppingCart, CheckCircle } from 'lucide-react'
import { medicineService, saleService } from '../../services/api'
import { useToast } from '../../context/ToastContext'
import StatusBadge from '../../components/StatusBadge'

export default function POSPage() {
  const toast = useToast()
  const searchRef = useRef(null)

  const [query,     setQuery]     = useState('')
  const [results,   setResults]   = useState([])
  const [searching, setSearching] = useState(false)
  const [cart,      setCart]      = useState([])
  const [customer,  setCustomer]  = useState({ name: '', phone: '' })
  const [payment,   setPayment]   = useState('Paid')
  const [processing,setProcessing]= useState(false)
  const [success,   setSuccess]   = useState(null)

  // Search medicines as user types
  useEffect(() => {
    if (!query.trim()) { setResults([]); return }
    const t = setTimeout(async () => {
      setSearching(true)
      try {
        const res = await medicineService.getAll({ search: query, limit: 10 })
        setResults(res.data.medicines || res.data || [])
      } catch {} finally { setSearching(false) }
    }, 300)
    return () => clearTimeout(t)
  }, [query])

  const addToCart = (med) => {
    const today = new Date()
    if (new Date(med.expiryDate) <= today) { toast.error(`${med.name} is expired`); return }
    if (med.quantity <= 0) { toast.error(`${med.name} is out of stock`); return }

    setCart(prev => {
      const existing = prev.find(i => i._id === med._id)
      if (existing) {
        if (existing.qty >= med.quantity) { toast.warning('Not enough stock'); return prev }
        return prev.map(i => i._id === med._id ? { ...i, qty: i.qty + 1 } : i)
      }
      return [...prev, { _id: med._id, name: med.name, sellingPrice: med.sellingPrice, qty: 1, maxQty: med.quantity }]
    })
    setQuery(''); setResults([])
  }

  const updateQty = (id, delta) => {
    setCart(prev => prev.map(i => {
      if (i._id !== id) return i
      const newQty = i.qty + delta
      if (newQty < 1) return i
      if (newQty > i.maxQty) { toast.warning('Not enough stock'); return i }
      return { ...i, qty: newQty }
    }))
  }

  const removeItem = (id) => setCart(prev => prev.filter(i => i._id !== id))

  const total = cart.reduce((s, i) => s + i.qty * i.sellingPrice, 0)

  const handleCheckout = async () => {
    if (!cart.length) { toast.warning('Cart is empty'); return }
    setProcessing(true)
    try {
      const sale = await saleService.create({
        customer,
        medicines: cart.map(i => ({ medicine: i._id, quantity: i.qty, sellingPrice: i.sellingPrice })),
        totalAmount: total,
        paymentStatus: payment,
      })
      setSuccess(sale.data)
      setCart([])
      setCustomer({ name: '', phone: '' })
      setPayment('Paid')
      toast.success(`Sale ${sale.data.invoiceNumber} completed!`)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Sale failed')
    } finally {
      setProcessing(false)
    }
  }

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <div className="page-header-row">
          <div><h1>Point of Sale</h1><p>Fast medicine billing</p></div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: 'var(--space-5)', alignItems: 'start' }}>

        {/* ── Left: Medicine search ── */}
        <div>
          <div className="card" style={{ marginBottom: 'var(--space-4)' }}>
            <div className="search-input-wrapper" style={{ position: 'relative' }}>
              <Search size={15} className="search-icon" />
              <input
                ref={searchRef}
                placeholder="Search medicine by name…"
                value={query}
                onChange={e => setQuery(e.target.value)}
                autoFocus
                style={{ width: '100%' }}
              />
            </div>

            {/* Search results dropdown */}
            {results.length > 0 && (
              <div style={{ marginTop: 8, border: '1px solid var(--border-color)', borderRadius: 'var(--border-radius)', overflow: 'hidden' }}>
                {results.map(med => (
                  <div key={med._id}
                    style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 14px', cursor: 'pointer', borderBottom: '1px solid var(--border-color)', transition: 'background var(--transition)' }}
                    onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-secondary)'}
                    onMouseLeave={e => e.currentTarget.style.background = ''}
                    onClick={() => addToCart(med)}
                  >
                    <div>
                      <div style={{ fontWeight: 600, fontSize: 'var(--font-size-sm)' }}>{med.name}</div>
                      <div style={{ fontSize: 'var(--font-size-xs)', color: 'var(--text-muted)' }}>{med.category} · Stock: {med.quantity}</div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontWeight: 700, color: 'var(--color-primary)' }}>₹{med.sellingPrice}</div>
                      <StatusBadge status={med.quantity === 0 ? 'Out of Stock' : 'In Stock'} />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Cart items */}
          {cart.length > 0 ? (
            <div className="table-container">
              <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--border-color)', fontWeight: 600 }}>
                Cart ({cart.length} item{cart.length !== 1 ? 's' : ''})
              </div>
              <table>
                <thead>
                  <tr><th>Medicine</th><th>Price</th><th>Qty</th><th>Subtotal</th><th></th></tr>
                </thead>
                <tbody>
                  {cart.map(item => (
                    <tr key={item._id}>
                      <td style={{ fontWeight: 500 }}>{item.name}</td>
                      <td>₹{item.sellingPrice}</td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <button className="btn btn-secondary btn-sm" style={{ padding: '3px 8px', minHeight: 'unset' }}
                            onClick={() => updateQty(item._id, -1)}><Minus size={12} /></button>
                          <span style={{ fontWeight: 700, minWidth: 24, textAlign: 'center' }}>{item.qty}</span>
                          <button className="btn btn-secondary btn-sm" style={{ padding: '3px 8px', minHeight: 'unset' }}
                            onClick={() => updateQty(item._id, +1)}><Plus size={12} /></button>
                        </div>
                      </td>
                      <td style={{ fontWeight: 700, color: 'var(--color-success)' }}>₹{(item.qty * item.sellingPrice).toFixed(2)}</td>
                      <td>
                        <button className="action-btn delete" onClick={() => removeItem(item._id)}><Trash2 size={14} /></button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="card" style={{ textAlign: 'center', padding: 48, color: 'var(--text-muted)' }}>
              <ShoppingCart size={40} style={{ margin: '0 auto 12px', opacity: 0.3 }} />
              <div>Search and click a medicine to add it to the cart</div>
            </div>
          )}
        </div>

        {/* ── Right: Checkout panel ── */}
        <div className="card" style={{ position: 'sticky', top: 80 }}>
          <div style={{ fontWeight: 700, fontSize: 'var(--font-size-lg)', marginBottom: 'var(--space-5)' }}>Checkout</div>

          <div className="form-group">
            <label className="form-label">Customer Name</label>
            <input className="form-control" placeholder="Walk-in Customer"
              value={customer.name} onChange={e => setCustomer(c => ({ ...c, name: e.target.value }))} />
          </div>
          <div className="form-group">
            <label className="form-label">Phone</label>
            <input className="form-control" placeholder="+91 98765 43210"
              value={customer.phone} onChange={e => setCustomer(c => ({ ...c, phone: e.target.value }))} />
          </div>
          <div className="form-group">
            <label className="form-label">Payment</label>
            <select className="form-control" value={payment} onChange={e => setPayment(e.target.value)}>
              {['Paid','Pending','Partial'].map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>

          <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: 'var(--space-4)', marginTop: 'var(--space-2)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
              <span style={{ color: 'var(--text-secondary)' }}>Items</span>
              <span>{cart.reduce((s, i) => s + i.qty, 0)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontWeight: 700, fontSize: 'var(--font-size-lg)' }}>Total</span>
              <span style={{ fontWeight: 800, fontSize: 'var(--font-size-3xl)', color: 'var(--color-success)' }}>
                ₹{total.toFixed(2)}
              </span>
            </div>
          </div>

          <button className="btn btn-primary w-full" style={{ marginTop: 'var(--space-5)', padding: '13px' }}
            onClick={handleCheckout} disabled={processing || !cart.length}>
            {processing
              ? <><span className="spinner spinner-sm spinner-inline" /> Processing…</>
              : <><CheckCircle size={16} /> Complete Sale</>}
          </button>

          {success && (
            <div className="alert alert-success" style={{ marginTop: 12, fontSize: 'var(--font-size-sm)' }}>
              ✓ Invoice <strong>{success.invoiceNumber}</strong> created
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
