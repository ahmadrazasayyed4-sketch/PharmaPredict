import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { getRequest } from '../services/api';

const HomePage = () => {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    const fetch = async () => {
      try {
        const data = await getRequest('/dashboard');
        setStats(data);
      } catch (err) {
        // ignore
      }
    };
    fetch();
  }, []);

  return (
    <>
    <Navbar />
    <main className="container py-5">
      <section className="row align-items-center py-5">
        <div className="col-lg-6 mb-4">
          <p className="text-uppercase text-primary fw-semibold mb-2">Smart Pharmacy Inventory Management</p>
          <h1 className="display-5 fw-bold">Manage medicines, monitor stock, track expiry dates, and streamline operations.</h1>
          <p className="lead text-muted">PharmaPredict helps pharmacies maintain accurate inventory, supplier records, sales tracking, expiry monitoring, and alerts from one centralized dashboard.</p>
          <div className="d-flex gap-3 flex-wrap mt-4">
            <Link to="/login" className="btn btn-primary btn-lg">Get Started</Link>
            <Link to="/features" className="btn btn-outline-primary btn-lg">Explore Features</Link>
          </div>
        </div>
        <div className="col-lg-6 text-center">
          <div className="hero-card p-4 rounded-4 shadow-sm bg-white">
            <h3 className="mb-3">Pharmacy Inventory Snapshot</h3>
            <div className="row text-center">
              <div className="col-6 mb-3">
                  <div className="card border-0 shadow-sm p-3">
                  <p className="mb-1 text-muted">Total Medicines</p>
                  <h4 className="mb-0">{stats ? stats.totalMedicines : '—'}</h4>
                </div>
              </div>
              <div className="col-6 mb-3">
                  <div className="card border-0 shadow-sm p-3">
                  <p className="mb-1 text-muted">Expiry Alerts</p>
                  <h4 className="mb-0">{stats ? (stats.expiredCount + (stats.expiring30||0) + (stats.expiring60||0) + (stats.expiring90||0)) : '—'}</h4>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-5">
        <div className="row g-4">
          {[
            { title: 'Medicine Management', text: 'Centralize medicine records with batch, category, and supplier details.' },
            { title: 'Inventory Tracking', text: 'Track stock levels, batches, and stock status in real time.' },
            { title: 'Expiry Monitoring', text: 'Monitor expiry dates and identify expiring medicines before they expire.' },
            { title: 'Supplier Management', text: 'Manage supplier contacts, company details, and supplied medicines.' },
            { title: 'Sales Tracking', text: 'Record sales, adjust inventory, and view sales trends.' },
            { title: 'Reports & Alerts', text: 'Generate inventory, sales, expiry, and low-stock reports.' },
          ].map((item) => (
            <div key={item.title} className="col-md-4">
              <div className="card h-100 border-0 shadow-sm p-4">
                <h5>{item.title}</h5>
                <p className="text-muted">{item.text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="py-5 bg-light rounded-4">
        <div className="row align-items-center">
          <div className="col-lg-6 mb-4">
            <h2 className="fw-bold">How it Works</h2>
            <p className="text-muted">A straightforward workflow for efficient pharmacy inventory management.</p>
            <div className="list-group list-group-flush">
              <div className="list-group-item bg-transparent border-0 p-0 mb-3">
                <h6 className="fw-semibold">1. Add Medicines</h6>
                <p className="text-muted mb-0">Register medicines with batch, quantity, supplier, and expiry details.</p>
              </div>
              <div className="list-group-item bg-transparent border-0 p-0 mb-3">
                <h6 className="fw-semibold">2. Manage Inventory</h6>
                <p className="text-muted mb-0">Track stock levels and automatically identify low or out-of-stock items.</p>
              </div>
              <div className="list-group-item bg-transparent border-0 p-0 mb-3">
                <h6 className="fw-semibold">3. Track Sales & Expiry</h6>
                <p className="text-muted mb-0">Record sales and monitor medicines approaching expiry.</p>
              </div>
              <div className="list-group-item bg-transparent border-0 p-0">
                <h6 className="fw-semibold">4. Generate Reports & Alerts</h6>
                <p className="text-muted mb-0">View actionable reports and receive inventory alerts for timely decisions.</p>
              </div>
            </div>
          </div>
          <div className="col-lg-6">
            <div className="feature-visual p-5 rounded-4 shadow-sm bg-white">
              <p className="text-muted mb-2">Professional dashboard experience</p>
              <div className="chart-placeholder rounded-4 bg-primary bg-opacity-10 p-4 text-primary">
                <h5>Inventory Metrics</h5>
                <p>Clear stock and expiry statistics in a modern dashboard layout.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-5 text-center">
        <h2 className="fw-bold">Take Control of Your Pharmacy Inventory</h2>
        <p className="text-muted">Streamline stock management, reduce expired waste, and simplify pharmacy operations.</p>
        <Link to="/login" className="btn btn-primary btn-lg">Get Started</Link>
      </section>
    </main>
    <Footer />
    </>
  );
};

export default HomePage;
