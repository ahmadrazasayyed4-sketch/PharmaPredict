import React, { useEffect, useState } from 'react';
import DashboardSidebar from '../../components/DashboardSidebar';
import LoadingSpinner from '../../components/LoadingSpinner';
import { getRequest, putRequest, deleteRequest } from '../../services/api';

const AlertsPage = () => {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchAlerts = async () => {
    setLoading(true);
    const data = await getRequest('/alerts');
    setAlerts(data || []);
    setLoading(false);
  };

  useEffect(() => {
    fetchAlerts();
  }, []);

  const changeStatus = async (alert) => {
    await putRequest(`/alerts/${alert._id}`, { status: alert.status === 'Read' ? 'Unread' : 'Read' });
    fetchAlerts();
  };

  const removeAlert = async (id) => {
    if (window.confirm('Delete this alert?')) {
      await deleteRequest(`/alerts/${id}`);
      fetchAlerts();
    }
  };

  return (
    <div className="dashboard-page d-flex">
      <div className="sidebar-container"><DashboardSidebar /></div>
      <div className="dashboard-content p-4">
        <div className="mb-4">
          <h2 className="fw-bold">Alerts Center</h2>
          <p className="text-muted">Monitor low stock, expiry, and inventory system alerts.</p>
        </div>

        <div className="card border-0 shadow-sm p-4">
          {loading ? (
            <LoadingSpinner />
          ) : (
            <div className="table-responsive">
              <table className="table mb-0 align-middle">
                <thead>
                  <tr>
                    <th>Type</th>
                    <th>Message</th>
                    <th>Status</th>
                    <th>Date</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {alerts.length === 0 ? (
                    <tr><td colSpan="5" className="text-center py-4 text-muted">No alerts available.</td></tr>
                  ) : (
                    alerts.map((alert) => (
                      <tr key={alert._id}>
                        <td>{alert.type}</td>
                        <td>{alert.message}</td>
                        <td>{alert.status}</td>
                        <td>{new Date(alert.createdAt).toLocaleDateString()}</td>
                        <td>
                          <button className="btn btn-sm btn-outline-primary me-2" onClick={() => changeStatus(alert)}>{alert.status === 'Read' ? 'Mark Unread' : 'Mark Read'}</button>
                          <button className="btn btn-sm btn-outline-danger" onClick={() => removeAlert(alert._id)}>Delete</button>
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
    </div>
  );
};

export default AlertsPage;
