import React, { useEffect, useState } from 'react';
import DashboardSidebar from '../../components/DashboardSidebar';
import LoadingSpinner from '../../components/LoadingSpinner';
import { getRequest, postRequest, deleteRequest, putRequest } from '../../services/api';
import { formatDate } from '../../utils/helpers';

const MedicinesPage = () => {
  const [medicines, setMedicines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState(null);
  const [formData, setFormData] = useState({ medicineName: '', genericName: '', category: '', batchNumber: '', quantity: 0, minimumStock: 0, unitPrice: 0, expiryDate: '', supplierId: '', description: '' });

  const fetchMedicines = async () => {
    setLoading(true);
    const data = await getRequest('/medicines');
    setMedicines(data || []);
    setLoading(false);
  };

  useEffect(() => {
    fetchMedicines();
  }, []);

  const filteredMedicines = medicines.filter((medicine) =>
    [medicine.medicineName, medicine.genericName, medicine.batchNumber].some((field) => field?.toLowerCase().includes(query.toLowerCase()))
  );

  const handleInput = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (selected) {
      await putRequest(`/medicines/${selected._id}`, formData);
      setSelected(null);
    } else {
      await postRequest('/medicines', formData);
    }
    setFormData({ medicineName: '', genericName: '', category: '', batchNumber: '', quantity: 0, minimumStock: 0, unitPrice: 0, expiryDate: '', supplierId: '', description: '' });
    fetchMedicines();
  };

  const handleEdit = (medicine) => {
    setSelected(medicine);
    setFormData({
      medicineName: medicine.medicineName,
      genericName: medicine.genericName,
      category: medicine.category,
      batchNumber: medicine.batchNumber,
      quantity: medicine.quantity,
      minimumStock: medicine.minimumStock,
      unitPrice: medicine.unitPrice,
      expiryDate: medicine.expiryDate?.slice(0, 10),
      supplierId: medicine.supplierId?._id || '',
      description: medicine.description || '',
    });
  };

  const handleDelete = async (id) => {
    if (window.confirm('Delete this medicine?')) {
      await deleteRequest(`/medicines/${id}`);
      fetchMedicines();
    }
  };

  return (
    <div className="dashboard-page d-flex">
      <div className="sidebar-container"><DashboardSidebar /></div>
      <div className="dashboard-content p-4">
        <div className="d-flex flex-column flex-md-row justify-content-between align-items-start gap-3 mb-4">
          <div>
            <h2 className="fw-bold">Medicine Management</h2>
            <p className="text-muted mb-0">View and manage all medicines with search, edit, and delete actions.</p>
          </div>
        </div>

        <div className="row gy-4">
          <div className="col-lg-8">
            <div className="card border-0 shadow-sm p-4">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h5 className="mb-0">Medicine List</h5>
                <input
                  type="search"
                  placeholder="Search medicines..."
                  className="form-control w-50"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
              </div>
              {loading ? (
                <LoadingSpinner />
              ) : (
                <div className="table-responsive">
                  <table className="table align-middle mb-0">
                    <thead>
                      <tr>
                        <th>Medicine Name</th>
                        <th>Generic Name</th>
                        <th>Category</th>
                        <th>Batch</th>
                        <th>Qty</th>
                        <th>Expiry</th>
                        <th>Status</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredMedicines.length === 0 ? (
                        <tr><td colSpan="8" className="text-center py-4 text-muted">No medicines found.</td></tr>
                      ) : (
                        filteredMedicines.map((medicine) => (
                          <tr key={medicine._id}>
                            <td>{medicine.medicineName}</td>
                            <td>{medicine.genericName}</td>
                            <td>{medicine.category}</td>
                            <td>{medicine.batchNumber}</td>
                            <td>{medicine.quantity}</td>
                            <td>{formatDate(medicine.expiryDate)}</td>
                            <td>{medicine.status}</td>
                            <td>
                              <button className="btn btn-sm btn-outline-primary me-2" onClick={() => handleEdit(medicine)}>Edit</button>
                              <button className="btn btn-sm btn-outline-danger" onClick={() => handleDelete(medicine._id)}>Delete</button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>

          <div className="col-lg-4">
            <div className="card border-0 shadow-sm p-4">
              <h5>{selected ? 'Edit Medicine' : 'Add Medicine'}</h5>
              <form onSubmit={handleSave}>
                {[
                  { label: 'Medicine Name', name: 'medicineName' },
                  { label: 'Generic Name', name: 'genericName' },
                  { label: 'Category', name: 'category' },
                  { label: 'Batch Number', name: 'batchNumber' },
                ].map((field) => (
                  <div key={field.name} className="mb-3">
                    <label className="form-label">{field.label}</label>
                    <input required name={field.name} value={formData[field.name]} onChange={handleInput} className="form-control" />
                  </div>
                ))}
                <div className="row">
                  <div className="col-6 mb-3">
                    <label className="form-label">Quantity</label>
                    <input required type="number" min="0" name="quantity" value={formData.quantity} onChange={handleInput} className="form-control" />
                  </div>
                  <div className="col-6 mb-3">
                    <label className="form-label">Minimum Stock</label>
                    <input required type="number" min="0" name="minimumStock" value={formData.minimumStock} onChange={handleInput} className="form-control" />
                  </div>
                </div>
                <div className="mb-3">
                  <label className="form-label">Unit Price</label>
                  <input required type="number" min="0" step="0.01" name="unitPrice" value={formData.unitPrice} onChange={handleInput} className="form-control" />
                </div>
                <div className="mb-3">
                  <label className="form-label">Expiry Date</label>
                  <input required type="date" name="expiryDate" value={formData.expiryDate} onChange={handleInput} className="form-control" />
                </div>
                <div className="mb-3">
                  <label className="form-label">Supplier ID</label>
                  <input required name="supplierId" value={formData.supplierId} onChange={handleInput} className="form-control" />
                </div>
                <div className="mb-3">
                  <label className="form-label">Description</label>
                  <textarea name="description" value={formData.description} onChange={handleInput} className="form-control" rows="3"></textarea>
                </div>
                <div className="d-flex gap-2">
                  <button type="submit" className="btn btn-primary">Save Medicine</button>
                  <button type="button" className="btn btn-outline-secondary" onClick={() => { setSelected(null); setFormData({ medicineName: '', genericName: '', category: '', batchNumber: '', quantity: 0, minimumStock: 0, unitPrice: 0, expiryDate: '', supplierId: '', description: '' }); }}>Cancel</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MedicinesPage;
