import React, { useState, useEffect, useCallback } from 'react'
import { Plus, Search, Eye, RefreshCw } from 'lucide-react'
import { purchaseService } from '../../services/api'
import { useToast } from '../../context/ToastContext'
import StatusBadge from '../../components/StatusBadge'
import Pagination from '../../components/Pagination'
import LoadingSpinner from '../../components/LoadingSpinner'
import EmptyState from '../../components/EmptyState'
import PurchaseModal from './modals/PurchaseModal'

const ITEMS_PER_PAGE = 10

export default function PurchasesPage() {
  const toast = useToast()
  const [purchases, setPurchases] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  const [addModal, setAddModal] = useState(false)
  const [viewPurchase, setViewPurchase] = useState(null)

  const fetchPurchases = useCallback(async () => {
    setLoading(true)
    try {
      const res = await purchaseService.getAll({ page, limit: ITEMS_PER_PAGE, search })
      setPurchases(res.data.purchases || res.data)
      setTotal(res.data.total || res.data.length || 0)
    } catch { toast.error('Failed to load purchases') }
    finally { setLoading(false) }
  }, [page, search])

  useEffect(() => { fetchPurchases() }, [fetchPurchases])

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <div className="page-header-row">
          <div><h1>Purchases</h1><p>Record medicine purchases from suppliers</p></div>
          <button className="btn btn-primary" onClick={() => setAddModal(true)}><Plus size={16} /> Record Purchase</button>
        </div>
      </div>

      <div className="table-container">
        <div className="table-toolbar">
          <div className="table-toolbar-left">
            <div className="search-input-wrapper" style={{ width: 260 }}>
              <Search size={14} className="search-icon" />
              <input placeholder="Search purchases…" value={search} onChange={e => { setSearch(e.target.value); setPage(1) }} />
            </div>
          </div>
          <button className="btn btn-secondary btn-sm" onClick={fetchPurchases}><RefreshCw size={14} /></button>
        </div>

        <div className="table-scroll-wrapper">
          {loading ? <div style={{ padding: 40, display: 'flex', justifyContent: 'center' }}><LoadingSpinner /></div>
            : purchases.length === 0 ? <EmptyState title="No purchase records" description="Record your first medicine purchase." action={<button className="btn btn-primary btn-sm" onClick={() => setAddModal(true)}><Plus size={14} /> Record Purchase</button>} />
            : (
              <table>
                <thead>
                  <tr>
                    <th>Purchase ID</th>
                    <th>Supplier</th>
                    <th>Medicines & Qty</th>
                    <th>Total Amount</th>
                    <th>Payment Status</th>
                    <th>Purchase Date</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {purchases.map(pur => (
                    <tr key={pur._id}>
                      <td>
                        <div style={{ fontFamily: 'monospace', fontWeight: 700, color: 'var(--color-primary)', fontSize: 'var(--font-size-sm)' }}>
                          PO-{pur._id?.slice(-6).toUpperCase()}
                        </div>
                        <div style={{ fontSize: 'var(--font-size-xs)', color: 'var(--text-muted)', marginTop: 2 }}>
                          {new Date(pur.purchaseDate).toLocaleDateString()}
                        </div>
                      </td>
                      <td>
                        <div style={{ fontWeight: 600 }}>{pur.supplier?.name || '—'}</div>
                        {pur.supplier?.companyName && <div style={{ fontSize: 'var(--font-size-xs)', color: 'var(--text-muted)' }}>{pur.supplier.companyName}</div>}
                      </td>
                      <td>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                          {(pur.medicines || []).slice(0, 2).map((item, i) => (
                            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                              <span style={{ fontSize: 'var(--font-size-xs)', color: 'var(--text-secondary)' }}>
                                {item.medicine?.name || 'Medicine'}
                              </span>
                              <span className="badge badge-gray" style={{ fontSize: 10 }}>×{item.quantity}</span>
                            </div>
                          ))}
                          {(pur.medicines?.length || 0) > 2 && (
                            <span style={{ fontSize: 'var(--font-size-xs)', color: 'var(--text-muted)' }}>+{pur.medicines.length - 2} more</span>
                          )}
                        </div>
                      </td>
                      <td style={{ fontWeight: 700 }}>₹{pur.totalAmount?.toLocaleString()}</td>
                      <td><StatusBadge status={pur.paymentStatus} /></td>
                      <td style={{ color: 'var(--text-secondary)' }}>{new Date(pur.purchaseDate).toLocaleDateString()}</td>
                      <td>
                        <button className="action-btn view" title="View" onClick={() => setViewPurchase(pur)}><Eye size={15} /></button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
        </div>
        <Pagination currentPage={page} totalPages={Math.ceil(total / ITEMS_PER_PAGE)} onPageChange={setPage} totalItems={total} itemsPerPage={ITEMS_PER_PAGE} />
      </div>

      {addModal && <PurchaseModal onClose={() => setAddModal(false)} onSaved={() => { setAddModal(false); fetchPurchases() }} />}

      {viewPurchase && (
        <div className="modal-overlay" onClick={() => setViewPurchase(null)}>
          <div className="modal animate-scale-in" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <span className="modal-title">Purchase Details</span>
              <button className="modal-close" onClick={() => setViewPurchase(null)}>✕</button>
            </div>
            <div className="modal-body">
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 20 }}>
                <div>
                  <div style={{ fontSize: 'var(--font-size-xs)', color: 'var(--text-muted)', marginBottom: 4 }}>SUPPLIER</div>
                  <div style={{ fontWeight: 600 }}>{viewPurchase.supplier?.name || '—'}</div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <StatusBadge status={viewPurchase.paymentStatus} />
                  <div style={{ color: 'var(--text-secondary)', fontSize: 'var(--font-size-sm)', marginTop: 4 }}>{new Date(viewPurchase.purchaseDate).toLocaleDateString()}</div>
                </div>
              </div>
              <div className="table-scroll-wrapper" style={{ border: '1px solid var(--border-color)', borderRadius: 'var(--border-radius)' }}>
                <table>
                  <thead><tr><th>Medicine</th><th>Qty</th><th>Price</th><th>Subtotal</th><th>Expiry</th></tr></thead>
                  <tbody>
                    {(viewPurchase.medicines || []).map((item, i) => (
                      <tr key={i}>
                        <td>{item.medicine?.name || '—'}</td>
                        <td>{item.quantity}</td>
                        <td>₹{item.purchasePrice?.toFixed(2)}</td>
                        <td style={{ fontWeight: 600 }}>₹{(item.quantity * item.purchasePrice).toFixed(2)}</td>
                        <td style={{ color: 'var(--text-muted)' }}>{item.expiryDate ? new Date(item.expiryDate).toLocaleDateString() : '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 16 }}>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ color: 'var(--text-muted)', fontSize: 'var(--font-size-sm)' }}>Total Amount</div>
                  <div style={{ fontSize: 'var(--font-size-2xl)', fontWeight: 700 }}>₹{viewPurchase.totalAmount?.toLocaleString()}</div>
                </div>
              </div>
            </div>
            <div className="modal-footer"><button className="btn btn-secondary" onClick={() => setViewPurchase(null)}>Close</button></div>
          </div>
        </div>
      )}
    </div>
  )
}
