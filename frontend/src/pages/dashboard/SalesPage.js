import React, { useEffect, useState } from 'react';
import DashboardSidebar from '../../components/DashboardSidebar';
import LoadingSpinner from '../../components/LoadingSpinner';
import { getRequest, postRequest } from '../../services/api';
import { formatDate, formatCurrency } from '../../utils/helpers';

const SalesPage = () => {
  const [sales, setSales] = useState([]);
  const [medicines, setMedicines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({ medicineId: '', quantity: 1, customerName: 'Walk-in Customer', paymentMethod: 'Cash', saleDate: '' });
  const [query, setQuery] = useState('');

  const fetchData = async () => {
    setLoading(true);
    const [salesData, medicinesData] = await Promise.all([getRequest('/sales'), getRequest('/medicines')]);
    setSales(salesData || []);
    setMedicines(medicinesData || []);
    setLoading(false);
  };

  useEffect(() => {
    fetchData();
  }, []);

  const filteredSales = sales.filter((sale) =>
    sale.customerName?.toLowerCase().includes(query.toLowerCase()) || sale.medicineId?.medicineName?.toLowerCase().includes(query.toLowerCase())
  );

  const handleInput = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleAddSale = async (e) => {
    e.preventDefault();
    const medicine = medicines.find((item) => item._id === formData.medicineId);
    if (!medicine) return;
    await postRequest('/sales', { ...formData, unitPrice: medicine.unitPrice, saleDate: formData.saleDate || new Date() });
    setFormData({ medicineId: '', quantity: 1, customerName: '', paymentMethod: 'Cash', saleDate: '' });
    fetchData();
  };

  return (
    <div className="dashboard-page d-flex">
      <div className="sidebar-container"><DashboardSidebar /></div>
      <div className="dashboard-content p-4">
        <div className="d-flex flex-column flex-md-row justify-content-between align-items-start gap-3 mb-4">
          <div>
            <h2 className="fw-bold">Sales Management</h2>
            <p className="text-muted mb-0">Record sales and keep inventory quantities updated automatically.</p>
          </div>
        </div>

        <div className="row gy-4">
          <div className="col-lg-7">
            <div className="card border-0 shadow-sm p-4">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h5 className="mb-0">Sales Records</h5>
                <input type="search" className="form-control w-50" placeholder="Search sales..." value={query} onChange={(e) => setQuery(e.target.value)} />
              </div>
              {loading ? (
                <LoadingSpinner />
              ) : (
                <div className="table-responsive">
                  <table className="table table-hover align-middle mb-0">
                    <thead>
                      <tr>
                        <th>Sale ID</th>
                        <th>Date</th>
                        <th>Medicine</th>
                        <th>Qty</th>
                        <th>Unit Price</th>
                        <th>Total</th>
                        <th>Customer</th>
                        <th>Payment</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredSales.length === 0 ? (
                        <tr><td colSpan="8" className="text-center py-4 text-muted">No sales records available.</td></tr>
                      ) : (
                        filteredSales.map((sale) => (
                          <tr key={sale._id}>
                            <td>{sale._id.slice(-6).toUpperCase()}</td>
                            <td>{formatDate(sale.saleDate)}</td>
                            <td>{sale.medicineId?.medicineName || 'N/A'}</td>
                            <td>{sale.quantity}</td>
                            <td>{formatCurrency(sale.unitPrice)}</td>
                            <td>{formatCurrency(sale.totalAmount)}</td>
                            <td>{sale.customerName}</td>
                            <td>{sale.paymentMethod}</td>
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
              <h5>Add Sale</h5>
              <form onSubmit={handleAddSale}>
                <div className="mb-3">
                  <label className="form-label">Medicine</label>
                  <select required name="medicineId" className="form-select" value={formData.medicineId} onChange={handleInput}>
                    <option value="">Select medicine</option>
                    {medicines.map((medicine) => (
                      <option key={medicine._id} value={medicine._id}>{medicine.medicineName} ({medicine.batchNumber})</option>
                    ))}
                  </select>
                </div>
                <div className="mb-3">
                  <label className="form-label">Quantity</label>
                  <input required type="number" min="1" name="quantity" className="form-control" value={formData.quantity} onChange={handleInput} />
                </div>
                <div className="mb-3">
                  <label className="form-label">Customer Name</label>
                  <input required name="customerName" className="form-control" value={formData.customerName} onChange={handleInput} />
                </div>
                <div className="mb-3">
                  <label className="form-label">Payment Method</label>
                  <select name="paymentMethod" className="form-select" value={formData.paymentMethod} onChange={handleInput}>
                    <option value="Cash">Cash</option>
                    <option value="Card">Card</option>
                    <option value="UPI">UPI</option>
                  </select>
                </div>
                <div className="mb-3">
                  <label className="form-label">Date</label>
                  <input type="date" name="saleDate" className="form-control" value={formData.saleDate} onChange={handleInput} />
                </div>
                <button type="submit" className="btn btn-primary">Record Sale</button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SalesPage;
