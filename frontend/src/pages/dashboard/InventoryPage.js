import React, { useEffect, useState } from 'react';
import DashboardSidebar from '../../components/DashboardSidebar';
import LoadingSpinner from '../../components/LoadingSpinner';
import { getRequest } from '../../services/api';
import { formatDate } from '../../utils/helpers';

const InventoryPage = () => {
  const [medicines, setMedicines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  const fetchMedicines = async () => {
    setLoading(true);
    const data = await getRequest('/medicines');
    setMedicines(data || []);
    setLoading(false);
  };

  useEffect(() => {
    fetchMedicines();
  }, []);

  const filteredMedicines = medicines.filter((medicine) => {
    const matchesQuery = [medicine.medicineName, medicine.genericName, medicine.batchNumber].some((field) => field?.toLowerCase().includes(query.toLowerCase()));
    const matchesStatus = statusFilter === 'All' || medicine.status === statusFilter;
    return matchesQuery && matchesStatus;
  });

  return (
    <div className="dashboard-page d-flex">
      <div className="sidebar-container"><DashboardSidebar /></div>
      <div className="dashboard-content p-4">
        <div className="d-flex flex-column flex-md-row justify-content-between align-items-start gap-3 mb-4">
          <div>
            <h2 className="fw-bold">Inventory Management</h2>
            <p className="text-muted mb-0">Track current stock, expiry dates, and stock status for all medicines.</p>
          </div>
        </div>

        <div className="card border-0 shadow-sm p-4 mb-4">
          <div className="row g-3">
            <div className="col-md-6">
              <input
                type="search"
                className="form-control"
                placeholder="Search by medicine, generic, or batch"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
            <div className="col-md-3">
              <select className="form-select" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                <option value="All">All Statuses</option>
                <option value="In Stock">In Stock</option>
                <option value="Low Stock">Low Stock</option>
                <option value="Out of Stock">Out of Stock</option>
              </select>
            </div>
          </div>
        </div>

        <div className="card border-0 shadow-sm p-4">
          {loading ? (
            <LoadingSpinner />
          ) : (
            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0">
                <thead>
                  <tr>
                    <th>Medicine</th>
                    <th>Batch</th>
                    <th>Expiry</th>
                    <th>Qty</th>
                    <th>Min Stock</th>
                    <th>Supplier</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredMedicines.length === 0 ? (
                    <tr><td colSpan="7" className="text-center py-4 text-muted">No inventory records found.</td></tr>
                  ) : (
                    filteredMedicines.map((medicine) => (
                      <tr key={medicine._id}>
                        <td>{medicine.medicineName}</td>
                        <td>{medicine.batchNumber}</td>
                        <td>{formatDate(medicine.expiryDate)}</td>
                        <td>{medicine.quantity}</td>
                        <td>{medicine.minimumStock}</td>
                        <td>{medicine.supplierId?.supplierName || 'N/A'}</td>
                        <td>{medicine.status}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default InventoryPage;
