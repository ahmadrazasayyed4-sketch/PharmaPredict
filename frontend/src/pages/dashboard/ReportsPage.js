import React from 'react';
import DashboardSidebar from '../../components/DashboardSidebar';

const ReportsPage = () => (
  <div className="dashboard-page d-flex">
    <div className="sidebar-container"><DashboardSidebar /></div>
    <div className="dashboard-content p-4">
      <div className="mb-4">
        <h2 className="fw-bold">Reports</h2>
        <p className="text-muted">Generate sales, inventory, expiry, and supplier reports for pharmacy operations.</p>
      </div>

      <div className="row g-4">
        {[
          { title: 'Sales Report', details: 'Daily, weekly, and monthly sales revenue summaries.' },
          { title: 'Inventory Report', details: 'Total medicines, stock totals, low-stock and out-of-stock items.' },
          { title: 'Expiry Report', details: 'Expired medicines, expiring soon, and safely stocked items.' },
          { title: 'Supplier Report', details: 'Supplier performance and medicine supply details.' },
        ].map((report) => (
          <div key={report.title} className="col-md-6">
            <div className="card border-0 shadow-sm p-4 h-100">
              <h5>{report.title}</h5>
              <p className="text-muted">{report.details}</p>
              <div className="d-flex gap-2 flex-wrap">
                <button className="btn btn-outline-primary btn-sm">Export CSV</button>
                <button className="btn btn-outline-secondary btn-sm">Print Report</button>
                <button className="btn btn-primary btn-sm">Download Report</button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  </div>
);

export default ReportsPage;
