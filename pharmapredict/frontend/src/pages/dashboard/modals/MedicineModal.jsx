import React, { useState, useEffect } from 'react'
import { X } from 'lucide-react'
import { medicineService } from '../../../services/api'
import { useToast } from '../../../context/ToastContext'

const CATEGORIES = ['Antibiotics','Analgesics','Antipyretics','Antacids','Vitamins & Supplements','Antidiabetics','Antihypertensives','Antihistamines','Steroids','Cough & Cold','Skin Care','Eye Care','Digestive','Cardiovascular','Respiratory','Neurological','Others']

const EMPTY = {
  name: '', genericName: '', category: '', manufacturer: '', batchNumber: '',
  quantity: '', minimumStock: '', purchasePrice: '', sellingPrice: '',
  manufacturingDate: '', expiryDate: '', supplier: '', description: ''
}

export default function MedicineModal({ medicine, suppliers, onClose, onSaved }) {
  const toast = useToast()
  const [form, setForm] = useState(EMPTY)
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)
  const isEdit = !!medicine

  useEffect(() => {
    if (medicine) {
      setForm({
        ...EMPTY,
        ...medicine,
        manufacturingDate: medicine.manufacturingDate ? medicine.manufacturingDate.slice(0,10) : '',
        expiryDate: medicine.expiryDate ? medicine.expiryDate.slice(0,10) : '',
        supplier: medicine.supplier?._id || medicine.supplier || '',
      })
    }
  }, [medicine])

  const handleChange = e => {
    const { name, value } = e.target
    setForm(f => ({ ...f, [name]: value }))
    setErrors(er => ({ ...er, [name]: '' }))
  }

  const validate = () => {
    const err = {}
    if (!form.name.trim()) err.name = 'Required'
    if (!form.category) err.category = 'Required'
    if (!form.manufacturer.trim()) err.manufacturer = 'Required'
    if (!form.batchNumber.trim()) err.batchNumber = 'Required'
    if (form.quantity === '' || isNaN(form.quantity) || Number(form.quantity) < 0) err.quantity = 'Valid quantity required'
    if (form.minimumStock === '' || isNaN(form.minimumStock) || Number(form.minimumStock) < 0) err.minimumStock = 'Valid minimum stock required'
    if (!form.purchasePrice || isNaN(form.purchasePrice) || Number(form.purchasePrice) <= 0) err.purchasePrice = 'Valid price required'
    if (!form.sellingPrice || isNaN(form.sellingPrice) || Number(form.sellingPrice) <= 0) err.sellingPrice = 'Valid price required'
    if (!form.expiryDate) err.expiryDate = 'Required'
    if (form.manufacturingDate && form.expiryDate && form.expiryDate < form.manufacturingDate) err.expiryDate = 'Expiry must be after manufacturing date'
    return err
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const err = validate()
    if (Object.keys(err).length) { setErrors(err); return }
    setLoading(true)
    try {
      const payload = { ...form, quantity: Number(form.quantity), minimumStock: Number(form.minimumStock), purchasePrice: Number(form.purchasePrice), sellingPrice: Number(form.sellingPrice) }
      if (isEdit) await medicineService.update(medicine._id, payload)
      else await medicineService.create(payload)
      toast.success(isEdit ? 'Medicine updated' : 'Medicine added')
      onSaved()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save medicine')
    } finally { setLoading(false) }
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal modal-lg animate-scale-in" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <span className="modal-title">{isEdit ? 'Edit Medicine' : 'Add Medicine'}</span>
          <button className="modal-close" onClick={onClose}><X size={16} /></button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Medicine Name <span className="required">*</span></label>
                <input name="name" className={`form-control ${errors.name?'is-invalid':''}`} value={form.name} onChange={handleChange} placeholder="e.g. Amoxicillin 500mg" />
                {errors.name && <span className="form-error">{errors.name}</span>}
              </div>
              <div className="form-group">
                <label className="form-label">Generic Name</label>
                <input name="genericName" className="form-control" value={form.genericName} onChange={handleChange} placeholder="Generic name" />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Category <span className="required">*</span></label>
                <select name="category" className={`form-control ${errors.category?'is-invalid':''}`} value={form.category} onChange={handleChange}>
                  <option value="">Select category</option>
                  {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
                {errors.category && <span className="form-error">{errors.category}</span>}
              </div>
              <div className="form-group">
                <label className="form-label">Manufacturer <span className="required">*</span></label>
                <input name="manufacturer" className={`form-control ${errors.manufacturer?'is-invalid':''}`} value={form.manufacturer} onChange={handleChange} placeholder="Manufacturer name" />
                {errors.manufacturer && <span className="form-error">{errors.manufacturer}</span>}
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Batch Number <span className="required">*</span></label>
                <input name="batchNumber" className={`form-control ${errors.batchNumber?'is-invalid':''}`} value={form.batchNumber} onChange={handleChange} placeholder="e.g. BT-2024-001" />
                {errors.batchNumber && <span className="form-error">{errors.batchNumber}</span>}
              </div>
              <div className="form-group">
                <label className="form-label">Supplier</label>
                <select name="supplier" className="form-control" value={form.supplier} onChange={handleChange}>
                  <option value="">Select supplier</option>
                  {suppliers.map(s => <option key={s._id} value={s._id}>{s.name}</option>)}
                </select>
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Quantity <span className="required">*</span></label>
                <input type="number" name="quantity" className={`form-control ${errors.quantity?'is-invalid':''}`} value={form.quantity} onChange={handleChange} min="0" placeholder="0" />
                {errors.quantity && <span className="form-error">{errors.quantity}</span>}
              </div>
              <div className="form-group">
                <label className="form-label">Minimum Stock Level <span className="required">*</span></label>
                <input type="number" name="minimumStock" className={`form-control ${errors.minimumStock?'is-invalid':''}`} value={form.minimumStock} onChange={handleChange} min="0" placeholder="0" />
                {errors.minimumStock && <span className="form-error">{errors.minimumStock}</span>}
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Purchase Price (₹) <span className="required">*</span></label>
                <input type="number" name="purchasePrice" className={`form-control ${errors.purchasePrice?'is-invalid':''}`} value={form.purchasePrice} onChange={handleChange} step="0.01" min="0.01" placeholder="0.00" />
                {errors.purchasePrice && <span className="form-error">{errors.purchasePrice}</span>}
              </div>
              <div className="form-group">
                <label className="form-label">Selling Price (₹) <span className="required">*</span></label>
                <input type="number" name="sellingPrice" className={`form-control ${errors.sellingPrice?'is-invalid':''}`} value={form.sellingPrice} onChange={handleChange} step="0.01" min="0.01" placeholder="0.00" />
                {errors.sellingPrice && <span className="form-error">{errors.sellingPrice}</span>}
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Manufacturing Date</label>
                <input type="date" name="manufacturingDate" className="form-control" value={form.manufacturingDate} onChange={handleChange} />
              </div>
              <div className="form-group">
                <label className="form-label">Expiry Date <span className="required">*</span></label>
                <input type="date" name="expiryDate" className={`form-control ${errors.expiryDate?'is-invalid':''}`} value={form.expiryDate} onChange={handleChange} />
                {errors.expiryDate && <span className="form-error">{errors.expiryDate}</span>}
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Description</label>
              <textarea name="description" className="form-control" value={form.description} onChange={handleChange} rows={3} placeholder="Optional description..." />
            </div>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? <span className="spinner spinner-sm spinner-inline" /> : null}
              {isEdit ? 'Update Medicine' : 'Add Medicine'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
