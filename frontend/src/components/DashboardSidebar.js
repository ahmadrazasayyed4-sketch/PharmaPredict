import React from 'react';
import { Link, useLocation } from 'react-router-dom';

const DashboardSidebar = () => {
  const location = useLocation();

  const links = [
    { path: '/dashboard', label: 'Dashboard' },
    { path: '/dashboard/medicines', label: 'Medicines' },
    { path: '/dashboard/inventory', label: 'Inventory' },
    { path: '/dashboard/suppliers', label: 'Suppliers' },
    { path: '/dashboard/sales', label: 'Sales' },
    { path: '/dashboard/reports', label: 'Reports' },
    { path: '/dashboard/alerts', label: 'Alerts' },
    { path: '/dashboard/settings', label: 'Settings' },
  ];

  return (
    <div className="sidebar bg-white shadow-sm p-3">
      <div className="sidebar-header mb-4">
        <h5 className="fw-bold">PharmaPredict</h5>
        <p className="text-muted small">Inventory Management</p>
      </div>
      <ul className="nav flex-column">
        {links.map((link) => (
          <li key={link.path} className="nav-item mb-2">
            <Link
              className={`nav-link rounded ${location.pathname === link.path ? 'active bg-primary text-white' : 'text-dark'}`}
              to={link.path}
            >
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
      <div className="mt-4 pt-3 border-top">
        <Link className="nav-link text-danger" to="/login">Logout</Link>
      </div>
    </div>
  );
};

export default DashboardSidebar;
