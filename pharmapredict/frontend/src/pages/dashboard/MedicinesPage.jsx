import React, { useState, useEffect, useCallback } from 'react'
import { Plus, Search, Eye, Edit2, Trash2, RefreshCw, CheckSquare, Square, Layers } from 'lucide-react'
import { medicineService, supplierService } from '../../services/api'
import { useToast } from '../../context/ToastContext'
import StatusBadge from '../../components/StatusBadge'
import Pagination from '../../components/Pagination'
import ConfirmDialog from '../../components/ConfirmDialog'
import LoadingSpinner from '../../components/LoadingSpinner'
import EmptyState from '../../components/EmptyState'
import { SkeletonTable } from '../../components/Skeleton'
import MedicineModal from './modals/MedicineModal'
import ViewMedicineModal from './modals/ViewMedicineModal'
import StockUpdateModal from './modals/StockUpdateModal'

const ITEMS_PER_PAGE = 10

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

export default function MedicinesPage() {
  const toast = useToast()
  const [medicines, setMedicines] = useState([])
  const [suppliers, setSuppliers] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  const [addModalOpen, setAddModalOpen] = useState(false)
  const [editMedicine, setEditMedicine] = useState(null)
  const [viewMedicine, setViewMedicine] = useState(null)
  const [stockMedicine, setStockMedicine] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)
  const [selected, setSelected] = useState([])   // bulk selection
  const [bulkDeleting, setBulkDeleting] = useState(false)
  const [showBulkConfirm, setShowBulkConfirm] = useState(false)

  const fetchMedicines = useCallback(async () => {
    setLoading(true)
    try {
      const res = await medicineService.getAll({ page, limit: ITEMS_PER_PAGE, search, category: categoryFilter, status: statusFilter })
      setMedicines(res.data.medicines || res.data)
      setTotal(res.data.total || res.data.length || 0)
    } catch {
      toast.error('Failed to load medicines')
    } finally { setLoading(false) }
  }, [page, search, categoryFilter, statusFilter])

  useEffect(() => { fetchMedicines() }, [fetchMedicines])
  useEffect(() => {
    supplierService.getAll({ limit: 100 }).then(res => setSuppliers(res.data.suppliers || res.data)).catch(() => {})
  }, [])

  const handleDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    const deleted = deleteTarget
    try {
      await medicineService.remove(deleted._id)
      toast.success('Medicine deleted', {
        undoLabel: 'Undo',
        onUndo: () => fetchMedicines(),
      })
      setDeleteTarget(null)
      fetchMedicines()
    } catch { toast.error('Failed to delete medicine') }
    finally { setDeleting(false) }
  }

  const handleBulkDelete = async () => {
    setBulkDeleting(true)
    try {
      await Promise.all(selected.map(id => medicineService.remove(id)))
      toast.success(`${selected.length} medicine(s) deleted`, {
        undoLabel: 'Undo',
        onUndo: () => fetchMedicines(),
      })
      setSelected([])
      setShowBulkConfirm(false)
      fetchMedicines()
    } catch { toast.error('Bulk delete failed') }
    finally { setBulkDeleting(false) }
  }

  const toggleSelect  = (id) => setSelected(p => p.includes(id) ? p.filter(i => i !== id) : [...p, id])
  const toggleAll     = ()  => setSelected(p => p.length === medicines.length ? [] : medicines.map(m => m._id))

  const categories = [...new Set(medicines.map(m => m.category).filter(Boolean))]

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <div className="page-header-row">
          <div>
            <h1>Medicines</h1>
            <p>Manage your complete medicine catalogue</p>
          </div>
          <button className="btn btn-primary" onClick={() => setAddModalOpen(true)}>
            <Plus size={16} /> Add Medicine
          </button>
        </div>
      </div>

      <div className="table-container">
        <div className="table-toolbar">
          <div className="table-toolbar-left">
            <div className="search-input-wrapper" style={{ width: 240 }}>
              <Search size={14} className="search-icon" />
              <input placeholder="Search medicines…" value={search} onChange={e => { setSearch(e.target.value); setPage(1) }} />
            </div>
            <select className="filter-select" value={categoryFilter} onChange={e => { setCategoryFilter(e.target.value); setPage(1) }}>
              <option value="">All Categories</option>
              {categories.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
            <select className="filter-select" value={statusFilter} onChange={e => { setStatusFilter(e.target.value); setPage(1) }}>
              <option value="">All Status</option>
              {['In Stock', 'Low Stock', 'Out of Stock', 'Expiring Soon', 'Expired'].map(s => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
          <button className="btn btn-secondary btn-sm" onClick={fetchMedicines}><RefreshCw size={14} /></button>
        </div>

        {/* Bulk action bar */}
        {selected.length > 0 && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 20px', background: 'var(--color-primary-50)', borderBottom: '1px solid var(--border-color)' }}>
            <span style={{ fontSize: 'var(--font-size-sm)', fontWeight: 600, color: 'var(--color-primary)' }}>
              <Layers size={14} style={{ marginRight: 6 }} />{selected.length} selected
            </span>
            <button className="btn btn-danger btn-sm" onClick={() => setShowBulkConfirm(true)}>
              <Trash2 size={13} /> Delete Selected
            </button>
            <button className="btn btn-secondary btn-sm" onClick={() => setSelected([])}>Clear</button>
          </div>
        )}

        <div className="table-scroll-wrapper">
          {loading ? (
            <SkeletonTable rows={8} cols={11} />
          ) : medicines.length === 0 ? (
            <EmptyState title="No medicines found" description="Add your first medicine to get started."
              action={<button className="btn btn-primary btn-sm" onClick={() => setAddModalOpen(true)}><Plus size={14} /> Add Medicine</button>} />
          ) : (
            <table>
              <thead>
                <tr>
                  <th style={{ width: 36 }}>
                    <button style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', display: 'flex' }}
                      onClick={toggleAll} title="Select all">
                      {selected.length === medicines.length ? <CheckSquare size={16} color="var(--color-primary)" /> : <Square size={16} />}
                    </button>
                  </th>
                  <th>Medicine Name</th>
                  <th>Category</th>
                  <th>Batch No.</th>
                  <th>Qty</th>
                  <th>Min Stock</th>
                  <th>Purchase ₹</th>
                  <th>Selling ₹</th>
                  <th>Expiry Date</th>
                  <th>Supplier</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {medicines.map(med => (
                  <tr key={med._id} style={{ background: selected.includes(med._id) ? 'var(--color-primary-50)' : '' }}>
                    <td>
                      <button style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', display: 'flex' }}
                        onClick={() => toggleSelect(med._id)}>
                        {selected.includes(med._id) ? <CheckSquare size={16} color="var(--color-primary)" /> : <Square size={16} />}
                      </button>
                    </td>
                    <td>
                      <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{med.name}</div>
                      <div style={{ fontSize: 'var(--font-size-xs)', color: 'var(--text-muted)', marginTop: 2 }}>{med.genericName}</div>
                    </td>
                    <td><span className="badge badge-primary">{med.category}</span></td>
                    <td style={{ fontFamily: 'monospace', fontSize: 'var(--font-size-xs)', color: 'var(--text-secondary)' }}>{med.batchNumber}</td>
                    <td>
                      <span style={{
                        fontWeight: 700, fontSize: 'var(--font-size-md)',
                        color: med.quantity === 0 ? 'var(--color-danger)' : med.quantity <= med.minimumStock ? 'var(--color-warning)' : 'var(--color-success)'
                      }}>
                        {med.quantity}
                      </span>
                    </td>
                    <td style={{ color: 'var(--text-muted)' }}>{med.minimumStock}</td>
                    <td style={{ color: 'var(--text-secondary)' }}>₹{med.purchasePrice?.toFixed(2)}</td>
                    <td style={{ fontWeight: 600, color: 'var(--color-success)' }}>₹{med.sellingPrice?.toFixed(2)}</td>
                    <td style={{ color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>
                      {med.expiryDate ? new Date(med.expiryDate).toLocaleDateString() : '—'}
                    </td>
                    <td>
                      {med.supplier ? (
                        <div>
                          <div style={{ fontWeight: 500, fontSize: 'var(--font-size-sm)' }}>{med.supplier?.name || '—'}</div>
                          {med.supplier?.companyName && (
                            <div style={{ fontSize: 'var(--font-size-xs)', color: 'var(--text-muted)' }}>{med.supplier.companyName}</div>
                          )}
                        </div>
                      ) : <span style={{ color: 'var(--text-muted)' }}>—</span>}
                    </td>
                    <td><StatusBadge status={getStatus(med)} /></td>
                    <td>
                      <div className="table-actions">
                        <button className="action-btn view" title="View" onClick={() => setViewMedicine(med)}><Eye size={15} /></button>
                        <button className="action-btn edit" title="Edit" onClick={() => setEditMedicine(med)}><Edit2 size={15} /></button>
                        <button className="action-btn stock" title="Update Stock" onClick={() => setStockMedicine(med)}><RefreshCw size={15} /></button>
                        <button className="action-btn delete" title="Delete" onClick={() => setDeleteTarget(med)}><Trash2 size={15} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
        <Pagination currentPage={page} totalPages={Math.ceil(total / ITEMS_PER_PAGE)} onPageChange={setPage} totalItems={total} itemsPerPage={ITEMS_PER_PAGE} />
      </div>

      {(addModalOpen || editMedicine) && (
        <MedicineModal medicine={editMedicine} suppliers={suppliers}
          onClose={() => { setAddModalOpen(false); setEditMedicine(null) }}
          onSaved={() => { setAddModalOpen(false); setEditMedicine(null); fetchMedicines() }} />
      )}
      {viewMedicine && <ViewMedicineModal medicine={viewMedicine} onClose={() => setViewMedicine(null)} />}
      {stockMedicine && (
        <StockUpdateModal medicine={stockMedicine}
          onClose={() => setStockMedicine(null)}
          onSaved={() => { setStockMedicine(null); fetchMedicines() }} />
      )}
      <ConfirmDialog isOpen={!!deleteTarget} title="Delete Medicine"
        message={`Delete "${deleteTarget?.name}"? This cannot be undone.`}
        onConfirm={handleDelete} onCancel={() => setDeleteTarget(null)} confirmText="Delete" loading={deleting} />

      <ConfirmDialog isOpen={showBulkConfirm} title="Bulk Delete"
        message={`Delete ${selected.length} selected medicine(s)? This cannot be undone.`}
        onConfirm={handleBulkDelete} onCancel={() => setShowBulkConfirm(false)}
        confirmText={`Delete ${selected.length}`} loading={bulkDeleting} />
    </div>
  )
}
