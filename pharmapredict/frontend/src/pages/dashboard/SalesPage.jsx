import React, { useState, useEffect, useCallback } from 'react'
import { Plus, Search, Eye, RefreshCw } from 'lucide-react'
import { saleService } from '../../services/api'
import { useToast } from '../../context/ToastContext'
import StatusBadge from '../../components/StatusBadge'
import Pagination from '../../components/Pagination'
import LoadingSpinner from '../../components/LoadingSpinner'
import EmptyState from '../../components/EmptyState'
import SaleModal from './modals/SaleModal'
import ViewSaleModal from './modals/ViewSaleModal'

const ITEMS_PER_PAGE = 10

export default function SalesPage() {
  const toast = useToast()
  const [sales, setSales] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  const [addModal, setAddModal] = useState(false)
  const [viewSale, setViewSale] = useState(null)
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')

  const fetchSales = useCallback(async () => {
    setLoading(true)
    try {
      const res = await saleService.getAll({ page, limit: ITEMS_PER_PAGE, search, dateFrom, dateTo })
      setSales(res.data.sales || res.data)
      setTotal(res.data.total || res.data.length || 0)
    } catch { toast.error('Failed to load sales') }
    finally { setLoading(false) }
  }, [page, search, dateFrom, dateTo])

  useEffect(() => { fetchSales() }, [fetchSales])

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <div className="page-header-row">
          <div><h1>Sales</h1><p>Track all medicine sales and invoices</p></div>
          <button className="btn btn-primary" onClick={() => setAddModal(true)}><Plus size={16} /> New Sale</button>
        </div>
      </div>

      <div className="table-container">
        <div className="table-toolbar">
          <div className="table-toolbar-left">
            <div className="search-input-wrapper" style={{ width: 220 }}>
              <Search size={14} className="search-icon" />
              <input placeholder="Search invoices…" value={search} onChange={e => { setSearch(e.target.value); setPage(1) }} />
            </div>
            <input type="date" className="filter-select" value={dateFrom} onChange={e => { setDateFrom(e.target.value); setPage(1) }} title="From date" />
            <input type="date" className="filter-select" value={dateTo} onChange={e => { setDateTo(e.target.value); setPage(1) }} title="To date" />
          </div>
          <button className="btn btn-secondary btn-sm" onClick={fetchSales}><RefreshCw size={14} /></button>
        </div>

        <div className="table-scroll-wrapper">
          {loading ? <div style={{ padding: 40, display: 'flex', justifyContent: 'center' }}><LoadingSpinner /></div>
            : sales.length === 0 ? <EmptyState title="No sales records" description="Create your first sale transaction." action={<button className="btn btn-primary btn-sm" onClick={() => setAddModal(true)}><Plus size={14} /> New Sale</button>} />
            : (
              <table>
                <thead>
                  <tr>
                    <th>Invoice #</th>
                    <th>Customer</th>
                    <th>Medicines & Qty</th>
                    <th>Total Amount</th>
                    <th>Payment Status</th>
                    <th>Date</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {sales.map(sale => (
                    <tr key={sale._id}>
                      <td>
                        <div style={{ fontFamily: 'monospace', fontWeight: 700, color: 'var(--color-primary)', fontSize: 'var(--font-size-sm)' }}>{sale.invoiceNumber}</div>
                        <div style={{ fontSize: 'var(--font-size-xs)', color: 'var(--text-muted)', marginTop: 2 }}>#{sale._id?.slice(-6)}</div>
                      </td>
                      <td>
                        <div style={{ fontWeight: 500 }}>{sale.customer?.name || 'Walk-in'}</div>
                        {sale.customer?.phone && <div style={{ fontSize: 'var(--font-size-xs)', color: 'var(--text-muted)' }}>{sale.customer.phone}</div>}
                      </td>
                      <td>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                          {(sale.medicines || []).slice(0, 2).map((item, i) => (
                            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                              <span style={{ fontSize: 'var(--font-size-xs)', color: 'var(--text-secondary)' }}>
                                {item.medicine?.name || 'Medicine'}
                              </span>
                              <span className="badge badge-gray" style={{ fontSize: 10 }}>×{item.quantity}</span>
                            </div>
                          ))}
                          {(sale.medicines?.length || 0) > 2 && (
                            <span style={{ fontSize: 'var(--font-size-xs)', color: 'var(--text-muted)' }}>+{sale.medicines.length - 2} more</span>
                          )}
                        </div>
                      </td>
                      <td style={{ fontWeight: 700, color: 'var(--color-success)' }}>₹{sale.totalAmount?.toLocaleString()}</td>
                      <td><StatusBadge status={sale.paymentStatus} /></td>
                      <td style={{ color: 'var(--text-secondary)' }}>{new Date(sale.date).toLocaleDateString()}</td>
                      <td>
                        <button className="action-btn view" title="View" onClick={() => setViewSale(sale)}><Eye size={15} /></button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
        </div>
        <Pagination currentPage={page} totalPages={Math.ceil(total / ITEMS_PER_PAGE)} onPageChange={setPage} totalItems={total} itemsPerPage={ITEMS_PER_PAGE} />
      </div>

      {addModal && <SaleModal onClose={() => setAddModal(false)} onSaved={() => { setAddModal(false); fetchSales() }} />}
      {viewSale && <ViewSaleModal sale={viewSale} onClose={() => setViewSale(null)} />}
    </div>
  )
}
