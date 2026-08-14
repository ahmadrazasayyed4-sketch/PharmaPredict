import React, { useEffect, useState, useContext } from 'react';
import DashboardSidebar from '../../components/DashboardSidebar';
import DashboardCard from '../../components/DashboardCard';
import { Bar, Doughnut } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, ArcElement, Tooltip, Legend } from 'chart.js';
import { getRequest } from '../../services/api';
import { formatCurrency, formatDate, statusBadge } from '../../utils/helpers';
import { ThemeContext } from '../../context/ThemeContext';

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, Tooltip, Legend);

const DashboardPage = () => {
  const { theme, toggleTheme } = useContext(ThemeContext);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [expiringList, setExpiringList] = useState([]);
  const [expiredList, setExpiredList] = useState([]);
  const [listsLoading, setListsLoading] = useState(true);
  const [user, setUser] = useState(null);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const data = await getRequest('/dashboard');
        setStats(data);
      } catch (err) {
        console.error('Failed to load dashboard stats', err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  useEffect(() => {
    const userData = localStorage.getItem('user');
    if (userData) {
      setUser(JSON.parse(userData));
    }
  }, []);

  useEffect(() => {
    const fetchLists = async () => {
      try {
        const exp = await getRequest('/medicines/expiring?days=30');
        const expd = await getRequest('/medicines/expired');
        setExpiringList(Array.isArray(exp) ? exp : []);
        setExpiredList(Array.isArray(expd) ? expd : []);
      } catch (err) {
        console.error('Failed to load expiry lists', err);
      } finally {
        setListsLoading(false);
      }
    };
    fetchLists();
  }, []);

  if (loading || !stats) {
    return (
      <div className="dashboard-page d-flex">
        <div className="sidebar-container"><DashboardSidebar /></div>
        <div className="dashboard-content p-4">
          <h3>Loading dashboard...</h3>
        </div>
      </div>
    );
  }

  const salesData = {
    labels: stats.monthlySalesSeries.labels,
    datasets: [{ label: 'Sales', data: stats.monthlySalesSeries.data, backgroundColor: '#0d6efd' }],
  };

  const stockData = {
    labels: ['In Stock', 'Low Stock', 'Out of Stock'],
    datasets: [{ data: [stats.inStockCount, stats.lowStockCount, stats.outOfStockCount], backgroundColor: ['#0d6efd', '#ffc107', '#dc3545'] }],
  };

  const expiryData = {
    labels: ['Expiring 30d', 'Expiring 60d', 'Expiring 90d', 'Safe'],
    datasets: [{ data: [stats.expiring30, stats.expiring60, stats.expiring90, stats.safeCount], backgroundColor: ['#fd7e14', '#0d6efd', '#198754', '#6c757d'] }],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: true,
    plugins: { legend: { display: true, position: 'bottom' } },
  };

  return (
    <div className="dashboard-page d-flex">
      <div className="sidebar-container"><DashboardSidebar /></div>
      <div className="dashboard-content p-4">
        <div className="d-flex flex-column flex-md-row justify-content-between align-items-start gap-3 mb-4">
          <div>
            <h2 className="fw-bold">Dashboard {user && <span className="text-primary">- Welcome, {user.name}!</span>}</h2>
            <p className="text-muted mb-0">Overview of pharmacy inventory performance and alerts.</p>
          </div>
          <button className="btn btn-outline-secondary" onClick={toggleTheme} title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}>
            {theme === 'light' ? '🌙 Dark Mode' : '☀️ Light Mode'}
          </button>
        </div>

        <div className="row">
          <DashboardCard title="Total Medicines" value={stats.totalMedicines} description="Complete medicine database." />
          <DashboardCard title="Total Stock Items" value={stats.totalStockItems} description="Current stock across batches." />
          <DashboardCard title="Low Stock Medicines" value={stats.lowStockCount} description="Items below minimum threshold." variant="warning" />
          <DashboardCard title="Expiry Alerts (90d + expired)" value={(stats.expiredCount || 0) + (stats.expiring30 || 0) + (stats.expiring60 || 0) + (stats.expiring90 || 0)} description="Expired or expiring within 90 days." variant="danger" />
          <DashboardCard title="Already Expired" value={stats.expiredCount} description="Medicines past expiry date." variant="danger" />
          <DashboardCard title="Total Suppliers" value={12} description="Verified pharmacy suppliers." variant="success" />
          <DashboardCard title="Monthly Sales" value={formatCurrency(stats.monthlyTotal)} description="Last 30 days sales total." />
        </div>

        <div className="row gy-4 mt-3">
          <div className="col-lg-6">
            <div className="card border-0 shadow-sm p-4 h-100">
              <h5>Monthly Sales</h5>
              <Bar data={salesData} options={chartOptions} />
            </div>
          </div>
          <div className="col-lg-6">
            <div className="row gy-4">
              <div className="col-12">
                <div className="card border-0 shadow-sm p-4 h-100">
                  <h5>Stock Status</h5>
                  <Doughnut data={stockData} options={chartOptions} />
                </div>
              </div>
              <div className="col-12">
                <div className="card border-0 shadow-sm p-4 h-100">
                  <h5>Expiry Overview</h5>
                  <Doughnut data={expiryData} options={chartOptions} />
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="row gy-4 mt-4">
          <div className="col-lg-6">
            <div className="card border-0 shadow-sm p-4">
              <h5>Expiring Within 30 Days ({expiringList.length})</h5>
              <div className="table-responsive">
                <table className="table table-sm mb-0">
                  <thead>
                    <tr>
                      <th>Medicine</th>
                      <th>Batch</th>
                      <th>Expiry</th>
                      <th>Qty</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {listsLoading ? (
                      <tr><td colSpan="5">Loading...</td></tr>
                    ) : expiringList.length === 0 ? (
                      <tr><td colSpan="5">No items expiring within 30 days.</td></tr>
                    ) : (
                      expiringList.slice(0, 12).map((m) => (
                        <tr key={m._id}>
                          <td>{m.medicineName}</td>
                          <td>{m.batchNumber}</td>
                          <td>{formatDate(m.expiryDate)}</td>
                          <td>{m.quantity}</td>
                          <td><span className={statusBadge(m.expiryStatus || (m.quantity===0? 'Out of Stock':'Expiring Soon'))}>{m.expiryStatus || 'Expiring'}</span></td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <div className="col-lg-6">
            <div className="card border-0 shadow-sm p-4">
              <h5>Already Expired ({expiredList.length})</h5>
              <div className="table-responsive">
                <table className="table table-sm mb-0">
                  <thead>
                    <tr>
                      <th>Medicine</th>
                      <th>Batch</th>
                      <th>Expiry</th>
                      <th>Qty</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {listsLoading ? (
                      <tr><td colSpan="5">Loading...</td></tr>
                    ) : expiredList.length === 0 ? (
                      <tr><td colSpan="5">No expired items.</td></tr>
                    ) : (
                      expiredList.slice(0, 12).map((m) => (
                        <tr key={m._id}>
                          <td>{m.medicineName}</td>
                          <td>{m.batchNumber}</td>
                          <td>{formatDate(m.expiryDate)}</td>
                          <td>{m.quantity}</td>
                          <td><span className={statusBadge('Expired')}>Expired</span></td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default DashboardPage;
