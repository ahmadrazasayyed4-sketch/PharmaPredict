import React, { useState, useEffect, useCallback } from 'react'
import { Plus, Edit2, Trash2, RefreshCw, Search, Eye } from 'lucide-react'
import { customerService } from '../../services/api'
import { useToast } from '../../context/ToastContext'
import Pagination from '../../components/Pagination'
import EmptyState from '../../components/EmptyState'
import ConfirmDialog from '../../components/ConfirmDialog'
import { SkeletonTable } from '../../components/Skeleton'

const ITEMS_PER_PAGE = 10
const EMPTY_FORM = { name: '', phone: '', email: '', address: '' }

export default function CustomersPage() {
  const toast = useToast()
  const [customers, setCustomers] = useState([])
  const [loading,   setLoading]   = useState(true)
  const [search,    setSearch]    = useState('')
  const [page,      setPage]      = useState(1)
  const [total,     setTotal]     = useState(0)
  const [modal,     setModal]     = useState(null) // null | 'add' | 'edit'
  const [form,      setForm]      = useState(EMPTY_FORM)
  const [saving,    setSaving]    = useState(false)
  const [delTarget, setDelTarget] = useState(null)
  const [deleting,  setDeleting]  = useState(false)
  const [errors,    setErrors]    = useState({})

  const fetch = useCallback(async () => {
    setLoading(true)
    try {
      const res = await customerService.getAll({ page, limit: ITEMS_PER_PAGE, search })
      setCustomers(res.data.customers || [])
      setTotal(res.data.total || 0)
    } catch { toast.error('Failed to load customers') }
    finally   { setLoading(false) }
  }, [page, search])

  useEffect(() => { fetch() }, [fetch])

  const openAdd  = () => { setForm(EMPTY_FORM); setErrors({}); setModal('add') }
  const openEdit = (c) => { setForm({ name: c.name, phone: c.phone||'', email: c.email||'', address: c.address||'' }); setErrors({}); setModal({ type: 'edit', id: c._id }) }

  const validate = () => {
    const e = {}
    if (!form.name.trim()) e.name = 'Name is required'
    return e
  }

  const handleSave = async () => {
    const e = validate(); if (Object.keys(e).length) { setErrors(e); return }
    setSaving(true)
    try {
      if (modal === 'add') await customerService.create(form)
      else                 await customerService.update(modal.id, form)
      toast.success(`Customer ${modal === 'add' ? 'added' : 'updated'}`)
      setModal(null); fetch()
    } catch (err) { toast.error(err.response?.data?.message || 'Save failed') }
    finally { setSaving(false) }
  }

  const handleDelete = async () => {
    setDeleting(true)
    const deleted = delTarget
    try {
      await customerService.remove(deleted._id)
      toast.success('Customer deleted', { undoLabel: 'Undo', onUndo: () => fetch() })
      setDelTarget(null); fetch()
    } catch (err) { toast.error(err.response?.data?.message || 'Delete failed') }
    finally { setDeleting(false) }
  }

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <div className="page-header-row">
          <div><h1>Customers</h1><p>Manage customer records</p></div>
          <button className="btn btn-primary" onClick={openAdd}><Plus size={16} /> Add Customer</button>
        </div>
      </div>

      <div className="table-container">
        <div className="table-toolbar">
          <div className="table-toolbar-left">
            <div className="search-input-wrapper" style={{ width: 240 }}>
              <Search size={14} className="search-icon" />
              <input placeholder="Search name, phone, email…" value={search}
                onChange={e => { setSearch(e.target.value); setPage(1) }} />
            </div>
          </div>
          <button className="btn btn-secondary btn-sm" onClick={fetch}><RefreshCw size={14} /></button>
        </div>

        <div className="table-scroll-wrapper">
          {loading ? <SkeletonTable rows={6} cols={5} /> : customers.length === 0
            ? <EmptyState title="No customers" description="Add your first customer." action={<button className="btn btn-primary btn-sm" onClick={openAdd}><Plus size={14} /> Add Customer</button>} />
            : (
              <table>
                <thead><tr><th>Name</th><th>Phone</th><th>Email</th><th>Address</th><th>Actions</th></tr></thead>
                <tbody>
                  {customers.map(c => (
                    <tr key={c._id}>
                      <td style={{ fontWeight: 600 }}>{c.name}</td>
                      <td style={{ color: 'var(--text-secondary)' }}>{c.phone || '—'}</td>
                      <td style={{ color: 'var(--text-secondary)' }}>{c.email || '—'}</td>
                      <td style={{ color: 'var(--text-secondary)', maxWidth: 180, overflow: 'hidden', textOverflow: 'ellipsis' }}>{c.address || '—'}</td>
                      <td>
                        <div className="table-actions">
                          <button className="action-btn edit" title="Edit" onClick={() => openEdit(c)}><Edit2 size={14} /></button>
                          <button className="action-btn delete" title="Delete" onClick={() => setDelTarget(c)}><Trash2 size={14} /></button>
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

      {/* Add/Edit Modal */}
      {modal && (
        <div className="modal-overlay" onClick={() => setModal(null)}>
          <div className="modal modal-sm animate-scale-in" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <span className="modal-title">{modal === 'add' ? 'Add Customer' : 'Edit Customer'}</span>
              <button className="modal-close" onClick={() => setModal(null)}>✕</button>
            </div>
            <div className="modal-body">
              {['name','phone','email','address'].map(field => (
                <div className="form-group" key={field}>
                  <label className="form-label" style={{ textTransform: 'capitalize' }}>
                    {field}{field === 'name' && <span className="required"> *</span>}
                  </label>
                  <input className={`form-control ${errors[field] ? 'is-invalid' : ''}`}
                    value={form[field]}
                    onChange={e => setForm(f => ({ ...f, [field]: e.target.value }))}
                    placeholder={field === 'phone' ? '+91 98765 43210' : field === 'email' ? 'customer@email.com' : ''} />
                  {errors[field] && <span className="form-error">{errors[field]}</span>}
                </div>
              ))}
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setModal(null)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
                {saving ? <span className="spinner spinner-sm spinner-inline" /> : null} Save
              </button>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog isOpen={!!delTarget} title="Delete Customer" message={`Delete ${delTarget?.name}?`}
        onConfirm={handleDelete} onCancel={() => setDelTarget(null)} confirmText="Delete" loading={deleting} />
    </div>
  )
}
