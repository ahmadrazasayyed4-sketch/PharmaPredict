import React, { useState, useEffect, useCallback } from 'react'
import { Plus, Search, Eye, Edit2, Trash2, RefreshCw, Truck, Mail, Phone } from 'lucide-react'
import { supplierService } from '../../services/api'
import { useToast } from '../../context/ToastContext'
import Pagination from '../../components/Pagination'
import ConfirmDialog from '../../components/ConfirmDialog'
import LoadingSpinner from '../../components/LoadingSpinner'
import EmptyState from '../../components/EmptyState'
import SupplierModal from './modals/SupplierModal'

const ITEMS_PER_PAGE = 10

const BG_COLORS = ['#2563eb','#0891b2','#16a34a','#7c3aed','#dc2626','#d97706','#0f766e','#9333ea']

function avatarBg(name) {
  if (!name) return '#2563eb'
  return BG_COLORS[name.charCodeAt(0) % BG_COLORS.length]
}

function initials(name) {
  if (!name) return '?'
  const parts = name.trim().split(' ')
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase()
  return name.slice(0, 2).toUpperCase()
}

export default function SuppliersPage() {
  const toast = useToast()
  const [suppliers, setSuppliers] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  const [addModal, setAddModal] = useState(false)
  const [editSupplier, setEditSupplier] = useState(null)
  const [viewSupplier, setViewSupplier] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const fetchSuppliers = useCallback(async () => {
    setLoading(true)
    try {
      const res = await supplierService.getAll({ page, limit: ITEMS_PER_PAGE, search })
      const data = res.data.suppliers || res.data || []
      setSuppliers(Array.isArray(data) ? data : [])
      setTotal(res.data.total || (Array.isArray(data) ? data.length : 0))
    } catch (err) {
      toast.error('Failed to load suppliers')
      setSuppliers([])
    } finally {
      setLoading(false)
    }
  }, [page, search])

  useEffect(() => { fetchSuppliers() }, [fetchSuppliers])

  const handleDelete = async () => {
    setDeleting(true)
    try {
      await supplierService.remove(deleteTarget._id)
      toast.success('Supplier deleted')
      setDeleteTarget(null)
      fetchSuppliers()
    } catch {
      toast.error('Failed to delete supplier')
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <div className="page-header-row">
          <div>
            <h1>Suppliers</h1>
            <p>Manage supplier relationships and contacts</p>
          </div>
          <button className="btn btn-primary" onClick={() => setAddModal(true)}>
            <Plus size={16} /> Add Supplier
          </button>
        </div>
      </div>

      <div className="table-container">
        <div className="table-toolbar">
          <div className="table-toolbar-left">
            <div className="search-input-wrapper" style={{ width: 280 }}>
              <Search size={14} className="search-icon" />
              <input
                placeholder="Search suppliers…"
                value={search}
                onChange={e => { setSearch(e.target.value); setPage(1) }}
              />
            </div>
          </div>
          <button className="btn btn-secondary btn-sm" onClick={fetchSuppliers}>
            <RefreshCw size={14} />
          </button>
        </div>

        <div className="table-scroll-wrapper">
          {loading ? (
            <div style={{ padding: 40, display: 'flex', justifyContent: 'center' }}>
              <LoadingSpinner />
            </div>
          ) : suppliers.length === 0 ? (
            <EmptyState
              icon={<Truck size={28} />}
              title="No suppliers found"
              description="Add your first supplier to get started."
              action={
                <button className="btn btn-primary btn-sm" onClick={() => setAddModal(true)}>
                  <Plus size={14} /> Add Supplier
                </button>
              }
            />
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Supplier Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Address</th>
                  <th>GST Number</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {suppliers.map(sup => (
                  <tr key={sup._id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div style={{
                          width: 38, height: 38, borderRadius: '50%', flexShrink: 0,
                          background: avatarBg(sup.name),
                          color: 'white', fontWeight: 700, fontSize: 13,
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                        }}>
                          {initials(sup.name)}
                        </div>
                        <div>
                          <div style={{ fontWeight: 700, fontSize: 'var(--font-size-sm)', color: 'var(--text-primary)' }}>
                            {sup.name || '—'}
                          </div>
                          <div style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-primary)', fontWeight: 500 }}>
                            {sup.companyName || '—'}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <Mail size={13} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
                        <span style={{ fontSize: 'var(--font-size-sm)', color: 'var(--text-secondary)' }}>
                          {sup.email || '—'}
                        </span>
                      </div>
                    </td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <Phone size={13} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
                        <span style={{ fontSize: 'var(--font-size-sm)', color: 'var(--text-secondary)' }}>
                          {sup.phone || '—'}
                        </span>
                      </div>
                    </td>
                    <td style={{ fontSize: 'var(--font-size-sm)', color: 'var(--text-muted)', maxWidth: 160 }}>
                      <span style={{ display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {sup.address || '—'}
                      </span>
                    </td>
                    <td>
                      {sup.gstNumber ? (
                        <span style={{
                          fontFamily: 'monospace', fontSize: 'var(--font-size-xs)',
                          background: 'var(--bg-secondary)', padding: '3px 8px',
                          borderRadius: 4, border: '1px solid var(--border-color)'
                        }}>
                          {sup.gstNumber}
                        </span>
                      ) : <span style={{ color: 'var(--text-muted)' }}>—</span>}
                    </td>
                    <td>
                      <div className="table-actions">
                        <button className="action-btn view" title="View" onClick={() => setViewSupplier(sup)}>
                          <Eye size={15} />
                        </button>
                        <button className="action-btn edit" title="Edit" onClick={() => setEditSupplier(sup)}>
                          <Edit2 size={15} />
                        </button>
                        <button className="action-btn delete" title="Delete" onClick={() => setDeleteTarget(sup)}>
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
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

      {/* Add / Edit Modal */}
      {(addModal || editSupplier) && (
        <SupplierModal
          supplier={editSupplier}
          onClose={() => { setAddModal(false); setEditSupplier(null) }}
          onSaved={() => { setAddModal(false); setEditSupplier(null); fetchSuppliers() }}
        />
      )}

      {/* View Modal */}
      {viewSupplier && (
        <div className="modal-overlay" onClick={() => setViewSupplier(null)}>
          <div className="modal modal-sm animate-scale-in" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <span className="modal-title">Supplier Details</span>
              <button className="modal-close" onClick={() => setViewSupplier(null)}>✕</button>
            </div>
            <div className="modal-body">
              <div style={{
                display: 'flex', alignItems: 'center', gap: 14,
                padding: '14px 16px', background: 'var(--bg-secondary)',
                borderRadius: 'var(--border-radius-lg)', marginBottom: 16
              }}>
                <div style={{
                  width: 48, height: 48, borderRadius: '50%', flexShrink: 0,
                  background: avatarBg(viewSupplier.name),
                  color: 'white', fontWeight: 700, fontSize: 16,
                  display: 'flex', alignItems: 'center', justifyContent: 'center'
                }}>
                  {initials(viewSupplier.name)}
                </div>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 'var(--font-size-lg)' }}>{viewSupplier.name}</div>
                  <div style={{ color: 'var(--color-primary)', fontSize: 'var(--font-size-sm)', fontWeight: 500 }}>
                    {viewSupplier.companyName || 'No company'}
                  </div>
                </div>
              </div>
              {[
                ['Email', viewSupplier.email],
                ['Phone', viewSupplier.phone],
                ['Address', viewSupplier.address],
                ['GST Number', viewSupplier.gstNumber],
              ].map(([k, v]) => (
                <div key={k} style={{
                  display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start',
                  padding: '10px 0', borderBottom: '1px solid var(--border-color)'
                }}>
                  <span style={{ fontSize: 'var(--font-size-sm)', color: 'var(--text-muted)', minWidth: 80 }}>{k}</span>
                  <span style={{ fontSize: 'var(--font-size-sm)', fontWeight: 500, textAlign: 'right', maxWidth: '65%' }}>{v || '—'}</span>
                </div>
              ))}
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setViewSupplier(null)}>Close</button>
              <button className="btn btn-primary btn-sm" onClick={() => { setEditSupplier(viewSupplier); setViewSupplier(null) }}>
                <Edit2 size={13} /> Edit
              </button>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        isOpen={!!deleteTarget}
        title="Delete Supplier"
        message={`Delete "${deleteTarget?.name}"? This cannot be undone.`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
        confirmText="Delete"
        loading={deleting}
      />
    </div>
  )
}
