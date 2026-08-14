import React, { useEffect, useState } from 'react';
import DashboardSidebar from '../../components/DashboardSidebar';
import LoadingSpinner from '../../components/LoadingSpinner';
import { getRequest, postRequest, putRequest, deleteRequest } from '../../services/api';

const SuppliersPage = () => {
  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({ supplierName: '', companyName: '', phone: '', email: '', address: '', gstNumber: '' });
  const [selected, setSelected] = useState(null);

  const fetchSuppliers = async () => {
    setLoading(true);
    const data = await getRequest('/suppliers');
    setSuppliers(data || []);
    setLoading(false);
  };

  useEffect(() => {
    fetchSuppliers();
  }, []);

  const handleInput = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (selected) {
      await putRequest(`/suppliers/${selected._id}`, formData);
      setSelected(null);
    } else {
      await postRequest('/suppliers', formData);
    }
    setFormData({ supplierName: '', companyName: '', phone: '', email: '', address: '', gstNumber: '' });
    fetchSuppliers();
  };

  const handleEdit = (supplier) => {
    setSelected(supplier);
    setFormData({
      supplierName: supplier.supplierName,
      companyName: supplier.companyName,
      phone: supplier.phone,
      email: supplier.email,
      address: supplier.address,
      gstNumber: supplier.gstNumber,
    });
  };

  const handleDelete = async (id) => {
    if (window.confirm('Delete this supplier?')) {
      await deleteRequest(`/suppliers/${id}`);
      fetchSuppliers();
    }
  };

  return (
    <div className="dashboard-page d-flex">
      <div className="sidebar-container"><DashboardSidebar /></div>
      <div className="dashboard-content p-4">
        <div className="d-flex flex-column flex-md-row justify-content-between align-items-start gap-3 mb-4">
          <div>
            <h2 className="fw-bold">Supplier Management</h2>
            <p className="text-muted mb-0">Maintain supplier records, contact details, and associated medicines.</p>
          </div>
        </div>

        <div className="row gy-4">
          <div className="col-lg-7">
            <div className="card border-0 shadow-sm p-4">
              <h5 className="mb-3">Suppliers</h5>
              {loading ? (
                <LoadingSpinner />
              ) : (
                <div className="table-responsive">
                  <table className="table align-middle mb-0">
                    <thead>
                      <tr>
                        <th>Supplier</th>
                        <th>Company</th>
                        <th>Phone</th>
                        <th>Email</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {suppliers.length === 0 ? (
                        <tr><td colSpan="5" className="text-center py-4 text-muted">No suppliers added yet.</td></tr>
                      ) : (
                        suppliers.map((supplier) => (
                          <tr key={supplier._id}>
                            <td>{supplier.supplierName}</td>
                            <td>{supplier.companyName}</td>
                            <td>{supplier.phone}</td>
                            <td>{supplier.email}</td>
                            <td>
                              <button className="btn btn-sm btn-outline-primary me-2" onClick={() => handleEdit(supplier)}>Edit</button>
                              <button className="btn btn-sm btn-outline-danger" onClick={() => handleDelete(supplier._id)}>Delete</button>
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

          <div className="col-lg-5">
            <div className="card border-0 shadow-sm p-4">
              <h5>{selected ? 'Edit Supplier' : 'Add Supplier'}</h5>
              <form onSubmit={handleSave}>
                {[
                  { label: 'Supplier Name', name: 'supplierName' },
                  { label: 'Company Name', name: 'companyName' },
                  { label: 'Phone', name: 'phone' },
                  { label: 'Email', name: 'email', type: 'email' },
                  { label: 'Address', name: 'address', type: 'textarea' },
                  { label: 'GST Number', name: 'gstNumber' },
                ].map((field) => (
                  <div key={field.name} className="mb-3">
                    <label className="form-label">{field.label}</label>
                    {field.type === 'textarea' ? (
                      <textarea name={field.name} className="form-control" rows="3" value={formData[field.name]} onChange={handleInput} required></textarea>
                    ) : (
                      <input required type={field.type || 'text'} name={field.name} value={formData[field.name]} onChange={handleInput} className="form-control" />
                    )}
                  </div>
                ))}
                <div className="d-flex gap-2">
                  <button type="submit" className="btn btn-primary">Save Supplier</button>
                  <button type="button" className="btn btn-outline-secondary" onClick={() => { setSelected(null); setFormData({ supplierName: '', companyName: '', phone: '', email: '', address: '', gstNumber: '' }); }}>Cancel</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SuppliersPage;
