import React, { useState, useEffect } from 'react'
import { X } from 'lucide-react'
import { supplierService } from '../../../services/api'
import { useToast } from '../../../context/ToastContext'

const EMPTY = { name: '', companyName: '', email: '', phone: '', address: '', gstNumber: '' }

export default function SupplierModal({ supplier, onClose, onSaved }) {
  const toast = useToast()
  const [form, setForm] = useState(EMPTY)
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)
  const isEdit = !!supplier

  useEffect(() => { if (supplier) setForm({ ...EMPTY, ...supplier }) }, [supplier])

  const handleChange = e => {
    setForm(f => ({ ...f, [e.target.name]: e.target.value }))
    setErrors(er => ({ ...er, [e.target.name]: '' }))
  }

  const validate = () => {
    const err = {}
    if (!form.name.trim()) err.name = 'Required'
    if (!form.email.trim()) err.email = 'Required'
    else if (!/\S+@\S+\.\S+/.test(form.email)) err.email = 'Invalid email'
    if (!form.phone.trim()) err.phone = 'Required'
    return err
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const err = validate()
    if (Object.keys(err).length) { setErrors(err); return }
    setLoading(true)
    try {
      if (isEdit) await supplierService.update(supplier._id, form)
      else await supplierService.create(form)
      toast.success(isEdit ? 'Supplier updated' : 'Supplier added')
      onSaved()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save supplier')
    } finally { setLoading(false) }
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal animate-scale-in" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <span className="modal-title">{isEdit ? 'Edit Supplier' : 'Add Supplier'}</span>
          <button className="modal-close" onClick={onClose}><X size={16} /></button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Supplier Name <span className="required">*</span></label>
                <input name="name" className={`form-control ${errors.name?'is-invalid':''}`} value={form.name} onChange={handleChange} placeholder="Contact person name" />
                {errors.name && <span className="form-error">{errors.name}</span>}
              </div>
              <div className="form-group">
                <label className="form-label">Company Name</label>
                <input name="companyName" className="form-control" value={form.companyName} onChange={handleChange} placeholder="Company / Business name" />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Email <span className="required">*</span></label>
                <input type="email" name="email" className={`form-control ${errors.email?'is-invalid':''}`} value={form.email} onChange={handleChange} placeholder="supplier@example.com" />
                {errors.email && <span className="form-error">{errors.email}</span>}
              </div>
              <div className="form-group">
                <label className="form-label">Phone <span className="required">*</span></label>
                <input name="phone" className={`form-control ${errors.phone?'is-invalid':''}`} value={form.phone} onChange={handleChange} placeholder="+91 98765 43210" />
                {errors.phone && <span className="form-error">{errors.phone}</span>}
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Address</label>
              <textarea name="address" className="form-control" value={form.address} onChange={handleChange} rows={2} placeholder="Full address" />
            </div>
            <div className="form-group">
              <label className="form-label">GST Number</label>
              <input name="gstNumber" className="form-control" value={form.gstNumber} onChange={handleChange} placeholder="GST registration number" />
            </div>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? <span className="spinner spinner-sm spinner-inline" /> : null}
              {isEdit ? 'Update Supplier' : 'Add Supplier'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
