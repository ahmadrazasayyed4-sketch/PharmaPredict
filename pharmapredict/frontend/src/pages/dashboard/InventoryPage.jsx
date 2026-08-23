import React, { useState, useEffect, useCallback } from 'react'
import { Search, RefreshCw } from 'lucide-react'
import { inventoryService } from '../../services/api'
import { useToast } from '../../context/ToastContext'
import StatusBadge from '../../components/StatusBadge'
import Pagination from '../../components/Pagination'
import LoadingSpinner from '../../components/LoadingSpinner'
import EmptyState from '../../components/EmptyState'

const ITEMS_PER_PAGE = 10

export default function InventoryPage() {
  const toast = useToast()
  const [inventory, setInventory] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)

  const fetchInventory = useCallback(async () => {
    setLoading(true)
    try {
      const res = await inventoryService.getAll({ page, limit: ITEMS_PER_PAGE, search, status: statusFilter })
      setInventory(res.data.medicines || res.data)
      setTotal(res.data.total || res.data.length || 0)
    } catch {
      toast.error('Failed to load inventory')
    } finally { setLoading(false) }
  }, [page, search, statusFilter])

  useEffect(() => { fetchInventory() }, [fetchInventory])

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

  function getStockBar(qty, min, max) {
    if (!max || max === 0) return 100
    return Math.min(100, Math.round((qty / Math.max(max, min * 3)) * 100))
  }

  function getBarColor(status) {
    if (status === 'In Stock') return 'var(--color-success)'
    if (status === 'Low Stock') return 'var(--color-warning)'
    if (status === 'Out of Stock' || status === 'Expired') return 'var(--color-danger)'
    return 'var(--color-warning)'
  }

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <div className="page-header-row">
          <div>
            <h1>Inventory</h1>
            <p>Real-time stock levels and medicine availability</p>
          </div>
          <button className="btn btn-secondary" onClick={fetchInventory}><RefreshCw size={14} /> Refresh</button>
        </div>
      </div>

      <div className="table-container">
        <div className="table-toolbar">
          <div className="table-toolbar-left">
            <div className="search-input-wrapper" style={{ width: 260 }}>
              <Search size={14} className="search-icon" />
              <input placeholder="Search medicines…" value={search} onChange={e => { setSearch(e.target.value); setPage(1) }} />
            </div>
            <select className="filter-select" value={statusFilter} onChange={e => { setStatusFilter(e.target.value); setPage(1) }}>
              <option value="">All Status</option>
              {['In Stock','Low Stock','Out of Stock','Expiring Soon','Expired'].map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
        </div>

        <div className="table-scroll-wrapper">
          {loading ? (
            <div style={{ padding: 40, display: 'flex', justifyContent: 'center' }}><LoadingSpinner /></div>
          ) : inventory.length === 0 ? (
            <EmptyState title="No inventory records" description="Add medicines to see inventory data." />
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Medicine</th>
                  <th>Batch No.</th>
                  <th>Current Stock</th>
                  <th>Min Stock</th>
                  <th>Stock Level</th>
                  <th>Status</th>
                  <th>Expiry Date</th>
                  <th>Supplier</th>
                  <th>Last Updated</th>
                </tr>
              </thead>
              <tbody>
                {inventory.map(med => {
                  const status = getStatus(med)
                  const pct = getStockBar(med.quantity, med.minimumStock)
                  return (
                    <tr key={med._id}>
                      <td>
                        <div className="med-name">{med.name}</div>
                        <div className="med-generic">{med.genericName}</div>
                      </td>
                      <td style={{ fontFamily: 'monospace', fontSize: 'var(--font-size-xs)' }}>{med.batchNumber}</td>
                      <td style={{ fontWeight: 700, fontSize: 'var(--font-size-md)' }}>{med.quantity}</td>
                      <td style={{ color: 'var(--text-muted)' }}>{med.minimumStock}</td>
                      <td style={{ minWidth: 100 }}>
                        <div style={{ height: 6, background: 'var(--bg-tertiary)', borderRadius: 99, overflow: 'hidden' }}>
                          <div style={{ width: `${pct}%`, height: '100%', background: getBarColor(status), borderRadius: 99, transition: 'width 0.3s' }} />
                        </div>
                        <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 2 }}>{pct}%</div>
                      </td>
                      <td><StatusBadge status={status} /></td>
                      <td style={{ color: 'var(--text-secondary)' }}>{med.expiryDate ? new Date(med.expiryDate).toLocaleDateString() : '—'}</td>
                      <td style={{ color: 'var(--text-secondary)' }}>{med.supplier?.name || '—'}</td>
                      <td style={{ color: 'var(--text-muted)', fontSize: 'var(--font-size-xs)' }}>{med.updatedAt ? new Date(med.updatedAt).toLocaleDateString() : '—'}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          )}
        </div>
        <Pagination currentPage={page} totalPages={Math.ceil(total / ITEMS_PER_PAGE)} onPageChange={setPage} totalItems={total} itemsPerPage={ITEMS_PER_PAGE} />
      </div>
    </div>
  )
}
