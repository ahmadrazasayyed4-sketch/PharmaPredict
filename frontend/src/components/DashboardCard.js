import React from 'react';

const DashboardCard = ({ title, value, description, variant = 'primary' }) => (
  <div className="col-12 col-md-6 col-xl-4 mb-4">
    <div className={`card shadow-sm border-0 h-100`}>
      <div className="card-body">
        <p className="text-uppercase small text-muted mb-2">{title}</p>
        <h3 className={`fw-bold text-${variant}`}>{value}</h3>
        {description && <p className="text-muted mb-0">{description}</p>}
      </div>
    </div>
  </div>
);

export default DashboardCard;
