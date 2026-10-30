import React, { useState, useEffect, useCallback } from 'react'
import { Bell, Trash2, CheckCheck, RefreshCw, AlertTriangle, XCircle, Clock, Package } from 'lucide-react'
import { alertService } from '../../services/api'
import { useToast } from '../../context/ToastContext'
import Pagination from '../../components/Pagination'
import LoadingSpinner from '../../components/LoadingSpinner'
import EmptyState from '../../components/EmptyState'
import ConfirmDialog from '../../components/ConfirmDialog'

const ITEMS_PER_PAGE = 15

const TYPE_CONFIG = {
  low_stock:    { label: 'Low Stock',     icon: AlertTriangle, color: 'var(--color-warning)',  bg: 'var(--color-warning-light)',  badge: 'badge-warning' },
  expiry_soon:  { label: 'Expiring Soon', icon: Clock,         color: 'var(--color-warning)',  bg: 'var(--color-warning-light)',  badge: 'badge-warning' },
  expired:      { label: 'Expired',       icon: XCircle,       color: 'var(--color-danger)',   bg: 'var(--color-danger-light)',   badge: 'badge-danger'  },
  out_of_stock: { label: 'Out of Stock',  icon: Package,       color: 'var(--color-danger)',   bg: 'var(--color-danger-light)',   badge: 'badge-danger'  },
}

export default function AlertsPage() {
  const toast = useToast()
  const [alerts, setAlerts] = useState([])
  const [loading, setLoading] = useState(true)
  const [typeFilter, setTypeFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  const [summary, setSummary] = useState({ low_stock: 0, expiry_soon: 0, expired: 0, out_of_stock: 0 })
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const fetchAlerts = useCallback(async () => {
    setLoading(true)
    try {
      // Fetch all for summary counts + paginated for table
      const [allRes, pageRes] = await Promise.all([
        alertService.getAll({ limit: 1000 }),
        alertService.getAll({ page, limit: ITEMS_PER_PAGE, type: typeFilter, status: statusFilter })
      ])

      const allAlerts = allRes.data.alerts || allRes.data
      const counts = { low_stock: 0, expiry_soon: 0, expired: 0, out_of_stock: 0 }
      allAlerts.forEach(a => { if (counts[a.type] !== undefined) counts[a.type]++ })
      setSummary(counts)

      setAlerts(pageRes.data.alerts || pageRes.data)
      setTotal(pageRes.data.total || pageRes.data.length || 0)
    } catch {
      toast.error('Failed to load alerts')
    } finally {
      setLoading(false)
    }
  }, [page, typeFilter, statusFilter])

  useEffect(() => { fetchAlerts() }, [fetchAlerts])

  const handleMarkRead = async (id) => {
    try {
      await alertService.markRead(id)
      setAlerts(prev => prev.map(a => a._id === id ? { ...a, status: 'read' } : a))
      toast.success('Marked as read')
    } catch { toast.error('Failed to update alert') }
  }

  const handleMarkAllRead = async () => {
    try {
      const unread = alerts.filter(a => a.status === 'unread')
      await Promise.all(unread.map(a => alertService.markRead(a._id)))
      setAlerts(prev => prev.map(a => ({ ...a, status: 'read' })))
      toast.success('All marked as read')
    } catch { toast.error('Failed to update alerts') }
  }

  const handleDelete = async () => {
    setDeleting(true)
    try {
      await alertService.remove(deleteTarget._id)
      toast.success('Alert deleted')
      setDeleteTarget(null)
      fetchAlerts()
    } catch { toast.error('Failed to delete alert') }
    finally { setDeleting(false) }
  }

  const unreadCount = alerts.filter(a => a.status === 'unread').length
  const totalAlerts = Object.values(summary).reduce((s, v) => s + v, 0)

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <div className="page-header-row">
          <div>
            <h1>Alerts</h1>
            <p>Monitor low stock, expiry, and out-of-stock medicines</p>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            {unreadCount > 0 && (
              <button className="btn btn-secondary" onClick={handleMarkAllRead}>
                <CheckCheck size={14} /> Mark All Read
              </button>
            )}
            <button className="btn btn-secondary" onClick={fetchAlerts}>
              <RefreshCw size={14} /> Refresh
            </button>
          </div>
        </div>
      </div>

      {/* Summary Cards — showing actual counts */}
      <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(4, 1fr)', marginBottom: 'var(--space-5)' }}>
        {Object.entries(TYPE_CONFIG).map(([type, cfg]) => {
          const Icon = cfg.icon
          const count = summary[type] || 0
          const isActive = typeFilter === type
          return (
            <div
              key={type}
              className="stat-card"
              style={{
                cursor: 'pointer',
                border: isActive ? `2px solid ${cfg.color}` : '1px solid var(--border-color)',
                transition: 'all var(--transition)',
              }}
              onClick={() => { setTypeFilter(t => t === type ? '' : type); setPage(1) }}
            >
              <div className="stat-icon" style={{ background: cfg.bg, color: cfg.color }}>
                <Icon size={20} />
              </div>
              <div className="stat-content">
                <div className="stat-value" style={{ color: count > 0 ? cfg.color : 'var(--text-primary)' }}>
                  {count}
                </div>
                <div className="stat-label">{cfg.label}</div>
                <div style={{ fontSize: 'var(--font-size-xs)', color: 'var(--text-muted)', marginTop: 2 }}>
                  {count > 0 ? 'Click to filter' : 'None active'}
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* Total banner */}
      {totalAlerts > 0 && (
        <div style={{
          display: 'flex', alignItems: 'center', gap: 12,
          background: 'var(--color-warning-light)', color: 'var(--color-warning-dark)',
          border: '1px solid rgba(217,119,6,0.25)', borderRadius: 'var(--border-radius-lg)',
          padding: '12px 16px', marginBottom: 'var(--space-4)',
          fontSize: 'var(--font-size-sm)', fontWeight: 500
        }}>
          <Bell size={16} />
          <span>
            <strong>{totalAlerts}</strong> total alert{totalAlerts !== 1 ? 's' : ''} —
            {summary.out_of_stock > 0 && <span style={{ color: 'var(--color-danger)', marginLeft: 6 }}>{summary.out_of_stock} out of stock,</span>}
            {summary.expired > 0 && <span style={{ color: 'var(--color-danger)', marginLeft: 6 }}>{summary.expired} expired,</span>}
            {summary.expiry_soon > 0 && <span style={{ color: 'var(--color-warning)', marginLeft: 6 }}>{summary.expiry_soon} expiring soon,</span>}
            {summary.low_stock > 0 && <span style={{ color: 'var(--color-warning)', marginLeft: 6 }}>{summary.low_stock} low stock</span>}
          </span>
          {typeFilter && (
            <button
              className="btn btn-secondary btn-sm"
              style={{ marginLeft: 'auto' }}
              onClick={() => { setTypeFilter(''); setPage(1) }}
            >
              Clear Filter
            </button>
          )}
        </div>
      )}

      <div className="table-container">
        <div className="table-toolbar">
          <div className="table-toolbar-left">
            <select className="filter-select" value={typeFilter} onChange={e => { setTypeFilter(e.target.value); setPage(1) }}>
              <option value="">All Types</option>
              <option value="low_stock">Low Stock ({summary.low_stock})</option>
              <option value="expiry_soon">Expiring Soon ({summary.expiry_soon})</option>
              <option value="expired">Expired ({summary.expired})</option>
              <option value="out_of_stock">Out of Stock ({summary.out_of_stock})</option>
            </select>
            <select className="filter-select" value={statusFilter} onChange={e => { setStatusFilter(e.target.value); setPage(1) }}>
              <option value="">All Status</option>
              <option value="unread">Unread</option>
              <option value="read">Read</option>
            </select>
          </div>
          {unreadCount > 0 && (
            <span className="badge badge-danger" style={{ padding: '5px 10px' }}>
              {unreadCount} unread
            </span>
          )}
        </div>

        <div className="table-scroll-wrapper">
          {loading
            ? <div style={{ padding: 40, display: 'flex', justifyContent: 'center' }}><LoadingSpinner /></div>
            : alerts.length === 0
            ? <EmptyState icon={<Bell size={28} />} title="No alerts" description="All clear — no alerts match this filter." />
            : (
              <table>
                <thead>
                  <tr>
                    <th>Type</th>
                    <th>Medicine</th>
                    <th>Current Qty</th>
                    <th>Min Stock</th>
                    <th>Message</th>
                    <th>Status</th>
                    <th>Date</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {alerts.map(alert => {
                    const cfg = TYPE_CONFIG[alert.type] || TYPE_CONFIG.low_stock
                    const Icon = cfg.icon
                    const med = alert.medicine
                    return (
                      <tr key={alert._id} style={{ opacity: alert.status === 'read' ? 0.65 : 1 }}>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                            <Icon size={15} color={cfg.color} />
                            <span className={`badge ${cfg.badge}`}>{cfg.label}</span>
                          </div>
                        </td>
                        <td>
                          <div style={{ fontWeight: 600, fontSize: 'var(--font-size-sm)' }}>{med?.name || '—'}</div>
                          {med?.genericName && <div style={{ fontSize: 'var(--font-size-xs)', color: 'var(--text-muted)' }}>{med.genericName}</div>}
                        </td>
                        {/* Current quantity */}
                        <td>
                          {med?.quantity !== undefined ? (
                            <span style={{
                              fontWeight: 700,
                              fontSize: 'var(--font-size-md)',
                              color: med.quantity === 0 ? 'var(--color-danger)' : med.quantity <= (med.minimumStock || 0) ? 'var(--color-warning)' : 'var(--text-primary)'
                            }}>
                              {med.quantity}
                            </span>
                          ) : <span style={{ color: 'var(--text-muted)' }}>—</span>}
                        </td>
                        {/* Minimum stock */}
                        <td>
                          {med?.minimumStock !== undefined ? (
                            <span style={{ color: 'var(--text-secondary)', fontSize: 'var(--font-size-sm)' }}>
                              {med.minimumStock}
                            </span>
                          ) : <span style={{ color: 'var(--text-muted)' }}>—</span>}
                        </td>
                        <td style={{ color: 'var(--text-secondary)', maxWidth: 260, whiteSpace: 'normal', lineHeight: 1.4, fontSize: 'var(--font-size-xs)' }}>
                          {alert.message}
                        </td>
                        <td>
                          <span className={`badge ${alert.status === 'unread' ? 'badge-warning' : 'badge-gray'}`}>
                            {alert.status === 'unread' ? 'Unread' : 'Read'}
                          </span>
                        </td>
                        <td style={{ color: 'var(--text-muted)', fontSize: 'var(--font-size-xs)' }}>
                          {/* For expiry alerts show medicine expiry date, for stock alerts show alert creation date */}
                          {(alert.type === 'expired' || alert.type === 'expiry_soon') && med?.expiryDate
                            ? <div>
                                <div style={{ color: alert.type === 'expired' ? 'var(--color-danger)' : 'var(--color-warning)', fontWeight: 600 }}>
                                  Expires: {new Date(med.expiryDate).toLocaleDateString()}
                                </div>
                                <div style={{ color: 'var(--text-muted)', marginTop: 2 }}>
                                  Alert: {new Date(alert.createdAt).toLocaleDateString()}
                                </div>
                              </div>
                            : new Date(alert.createdAt).toLocaleDateString()
                          }
                        </td>
                        <td>
                          <div className="table-actions">
                            {alert.status === 'unread' && (
                              <button className="action-btn stock" title="Mark as read" onClick={() => handleMarkRead(alert._id)}>
                                <CheckCheck size={15} />
                              </button>
                            )}
                            <button className="action-btn delete" title="Delete" onClick={() => setDeleteTarget(alert)}>
                              <Trash2 size={15} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            )}
        </div>
        <Pagination
          currentPage={page}
          totalPages={Math.ceil(total / ITEMS_PER_PAGE)}
          onPageChange={setPage}
          totalItems={total}
          itemsPerPage={ITEMS_PER_PAGE}
        />
      </div>

      <ConfirmDialog
        isOpen={!!deleteTarget}
        title="Delete Alert"
        message="Delete this alert permanently?"
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
        confirmText="Delete"
        loading={deleting}
      />
    </div>
  )
}
