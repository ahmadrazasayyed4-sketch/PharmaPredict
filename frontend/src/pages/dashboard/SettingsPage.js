import React, { useState } from 'react';
import DashboardSidebar from '../../components/DashboardSidebar';

const SettingsPage = () => {
  const [profile, setProfile] = useState({ name: 'Admin User', email: 'admin@pharmapredict.com', phone: '+1 (555) 123-4567' });
  const [pharmacy, setPharmacy] = useState({ pharmacyName: 'PharmaPredict Pharmacy', address: '123 Health Lane, Cityville', phone: '+1 (555) 123-4567', email: 'support@pharmapredict.com', licenseNumber: 'RX-2026-001' });
  const [notifications, setNotifications] = useState({ lowStock: true, expiryAlerts: true, outOfStock: true });

  return (
    <div className="dashboard-page d-flex">
      <div className="sidebar-container"><DashboardSidebar /></div>
      <div className="dashboard-content p-4">
        <div className="mb-4">
          <h2 className="fw-bold">Settings</h2>
          <p className="text-muted">Manage profile, pharmacy details, notifications, and appearance.</p>
        </div>

        <div className="row gy-4">
          <div className="col-lg-6">
            <div className="card border-0 shadow-sm p-4">
              <h5>Profile</h5>
              <div className="mb-3">
                <label className="form-label">Name</label>
                <input className="form-control" value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })} />
              </div>
              <div className="mb-3">
                <label className="form-label">Email</label>
                <input className="form-control" value={profile.email} onChange={(e) => setProfile({ ...profile, email: e.target.value })} />
              </div>
              <div className="mb-3">
                <label className="form-label">Phone</label>
                <input className="form-control" value={profile.phone} onChange={(e) => setProfile({ ...profile, phone: e.target.value })} />
              </div>
              <button className="btn btn-primary">Save Profile</button>
            </div>
          </div>
          <div className="col-lg-6">
            <div className="card border-0 shadow-sm p-4">
              <h5>Pharmacy Information</h5>
              <div className="mb-3">
                <label className="form-label">Pharmacy Name</label>
                <input className="form-control" value={pharmacy.pharmacyName} onChange={(e) => setPharmacy({ ...pharmacy, pharmacyName: e.target.value })} />
              </div>
              <div className="mb-3">
                <label className="form-label">Address</label>
                <input className="form-control" value={pharmacy.address} onChange={(e) => setPharmacy({ ...pharmacy, address: e.target.value })} />
              </div>
              <div className="mb-3">
                <label className="form-label">Phone</label>
                <input className="form-control" value={pharmacy.phone} onChange={(e) => setPharmacy({ ...pharmacy, phone: e.target.value })} />
              </div>
              <div className="mb-3">
                <label className="form-label">Email</label>
                <input className="form-control" value={pharmacy.email} onChange={(e) => setPharmacy({ ...pharmacy, email: e.target.value })} />
              </div>
              <div className="mb-3">
                <label className="form-label">License Number</label>
                <input className="form-control" value={pharmacy.licenseNumber} onChange={(e) => setPharmacy({ ...pharmacy, licenseNumber: e.target.value })} />
              </div>
              <button className="btn btn-primary">Save Pharmacy Info</button>
            </div>
          </div>
          <div className="col-12">
            <div className="card border-0 shadow-sm p-4">
              <h5>Notification Settings</h5>
              <div className="form-check form-switch mb-3">
                <input className="form-check-input" type="checkbox" checked={notifications.lowStock} onChange={() => setNotifications({ ...notifications, lowStock: !notifications.lowStock })} />
                <label className="form-check-label">Low Stock Alerts</label>
              </div>
              <div className="form-check form-switch mb-3">
                <input className="form-check-input" type="checkbox" checked={notifications.expiryAlerts} onChange={() => setNotifications({ ...notifications, expiryAlerts: !notifications.expiryAlerts })} />
                <label className="form-check-label">Expiry Alerts</label>
              </div>
              <div className="form-check form-switch">
                <input className="form-check-input" type="checkbox" checked={notifications.outOfStock} onChange={() => setNotifications({ ...notifications, outOfStock: !notifications.outOfStock })} />
                <label className="form-check-label">Out-of-Stock Alerts</label>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SettingsPage;
