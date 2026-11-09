import React, { useState, useEffect, useCallback } from 'react'
import { Plus, Edit2, Trash2, RefreshCw, Search, ToggleLeft, ToggleRight, Shield } from 'lucide-react'
import { userService } from '../../services/api'
import { useToast } from '../../context/ToastContext'
import { useAuth } from '../../context/AuthContext'
import Pagination from '../../components/Pagination'
import LoadingSpinner from '../../components/LoadingSpinner'
import EmptyState from '../../components/EmptyState'
import ConfirmDialog from '../../components/ConfirmDialog'
import { SkeletonTable } from '../../components/Skeleton'

const ROLES = ['admin', 'pharmacist', 'manager', 'staff']
const ITEMS_PER_PAGE = 10

export default function UsersPage() {
  const toast       = useToast()
  const { user: me } = useAuth()

  const [users,   setUsers]   = useState([])
  const [loading, setLoading] = useState(true)
  const [search,  setSearch]  = useState('')
  const [role,    setRole]    = useState('')
  const [page,    setPage]    = useState(1)
  const [total,   setTotal]   = useState(0)
  const [delTarget, setDelTarget] = useState(null)
  const [deleting,  setDeleting]  = useState(false)
  const [editUser,  setEditUser]  = useState(null)
  const [editForm,  setEditForm]  = useState({ name: '', phone: '', role: 'pharmacist' })
  const [saving,    setSaving]    = useState(false)

  const fetchUsers = useCallback(async () => {
    setLoading(true)
    try {
      const res = await userService.getAll({ page, limit: ITEMS_PER_PAGE, search, role })
      setUsers(res.data.users || [])
      setTotal(res.data.total || 0)
    } catch {
      toast.error('Failed to load users')
    } finally {
      setLoading(false)
    }
  }, [page, search, role])

  useEffect(() => { fetchUsers() }, [fetchUsers])

  const handleDelete = async () => {
    setDeleting(true)
    const deleted = delTarget
    try {
      await userService.remove(deleted._id)
      toast.success(`${deleted.name} deleted`, {
        undoLabel: 'Undo', onUndo: () => fetchUsers(),
      })
      setDelTarget(null)
      fetchUsers()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed')
    } finally {
      setDeleting(false) }
  }

  const handleToggle = async (u) => {
    try {
      await userService.toggleStatus(u._id)
      toast.success(`${u.name} ${u.isActive ? 'deactivated' : 'activated'}`)
      fetchUsers()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update status')
    }
  }

  const openEdit = (u) => {
    setEditUser(u)
    setEditForm({ name: u.name, phone: u.phone || '', role: u.role })
  }

  const handleSaveEdit = async () => {
    setSaving(true)
    try {
      await userService.update(editUser._id, editForm)
      toast.success('User updated')
      setEditUser(null)
      fetchUsers()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <div className="page-header-row">
          <div><h1>Users</h1><p>Manage pharmacy staff accounts</p></div>
          <button className="btn btn-secondary btn-sm" onClick={fetchUsers}>
            <RefreshCw size={14} /> Refresh
          </button>
        </div>
      </div>

      <div className="table-container">
        <div className="table-toolbar">
          <div className="table-toolbar-left">
            <div className="search-input-wrapper" style={{ width: 220 }}>
              <Search size={14} className="search-icon" />
              <input placeholder="Search users…" value={search}
                onChange={e => { setSearch(e.target.value); setPage(1) }} />
            </div>
            <select className="filter-select" value={role} onChange={e => { setRole(e.target.value); setPage(1) }}>
              <option value="">All Roles</option>
              {ROLES.map(r => <option key={r} value={r}>{r.charAt(0).toUpperCase() + r.slice(1)}</option>)}
            </select>
          </div>
        </div>

        <div className="table-scroll-wrapper">
          {loading ? <SkeletonTable rows={5} cols={6} /> : users.length === 0
            ? <EmptyState title="No users found" description="No users match your search." />
            : (
              <table>
                <thead>
                  <tr>
                    <th>Name</th><th>Email</th><th>Phone</th>
                    <th>Role</th><th>Status</th><th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map(u => (
                    <tr key={u._id}>
                      <td>
                        <div style={{ fontWeight: 600 }}>{u.name}</div>
                        {u._id === me?._id && <span className="badge badge-primary" style={{ fontSize: 10 }}>You</span>}
                      </td>
                      <td style={{ color: 'var(--text-secondary)' }}>{u.email}</td>
                      <td style={{ color: 'var(--text-secondary)' }}>{u.phone || '—'}</td>
                      <td>
                        <span className={`badge ${u.role === 'admin' ? 'badge-danger' : 'badge-gray'}`}>
                          {u.role === 'admin' && <Shield size={10} style={{ marginRight: 3 }} />}
                          {u.role}
                        </span>
                      </td>
                      <td>
                        <span className={`badge ${u.isActive !== false ? 'badge-success' : 'badge-danger'}`}>
                          {u.isActive !== false ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td>
                        <div className="table-actions">
                          <button className="action-btn edit" title="Edit" onClick={() => openEdit(u)}>
                            <Edit2 size={14} />
                          </button>
                          <button className="action-btn" title={u.isActive !== false ? 'Deactivate' : 'Activate'}
                            onClick={() => handleToggle(u)} disabled={u._id === me?._id}
                            style={{ color: 'var(--text-muted)' }}>
                            {u.isActive !== false ? <ToggleRight size={16} color="var(--color-success)" /> : <ToggleLeft size={16} />}
                          </button>
                          <button className="action-btn delete" title="Delete"
                            onClick={() => setDelTarget(u)} disabled={u._id === me?._id}>
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
        </div>
        <Pagination currentPage={page} totalPages={Math.ceil(total / ITEMS_PER_PAGE)}
          onPageChange={setPage} totalItems={total} itemsPerPage={ITEMS_PER_PAGE} />
      </div>

      {/* Edit Modal */}
      {editUser && (
        <div className="modal-overlay" onClick={() => setEditUser(null)}>
          <div className="modal modal-sm animate-scale-in" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <span className="modal-title">Edit User</span>
              <button className="modal-close" onClick={() => setEditUser(null)}>✕</button>
            </div>
            <div className="modal-body">
              <div className="form-group">
                <label className="form-label">Name</label>
                <input className="form-control" value={editForm.name}
                  onChange={e => setEditForm(f => ({ ...f, name: e.target.value }))} />
              </div>
              <div className="form-group">
                <label className="form-label">Phone</label>
                <input className="form-control" value={editForm.phone}
                  onChange={e => setEditForm(f => ({ ...f, phone: e.target.value }))} />
              </div>
              <div className="form-group">
                <label className="form-label">Role</label>
                <select className="form-control" value={editForm.role}
                  onChange={e => setEditForm(f => ({ ...f, role: e.target.value }))}>
                  {ROLES.map(r => <option key={r} value={r}>{r.charAt(0).toUpperCase() + r.slice(1)}</option>)}
                </select>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setEditUser(null)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleSaveEdit} disabled={saving}>
                {saving ? <span className="spinner spinner-sm spinner-inline" /> : null} Save
              </button>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog isOpen={!!delTarget} title="Delete User"
        message={`Delete ${delTarget?.name}? This cannot be undone.`}
        onConfirm={handleDelete} onCancel={() => setDelTarget(null)}
        confirmText="Delete" loading={deleting} />
    </div>
  )
}
