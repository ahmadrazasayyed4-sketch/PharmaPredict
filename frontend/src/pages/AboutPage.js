import React from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

const AboutPage = () => (
  <>
    <Navbar />
    <main className="container py-5">
      <section className="text-center mb-5">
        <p className="text-uppercase text-primary fw-semibold mb-2">About PharmaPredict</p>
        <h1 className="fw-bold">A better way to manage pharmacy inventory</h1>
        <p className="lead text-muted">PharmaPredict provides a centralized inventory management solution designed for pharmacies and medical stores to manage medicines, stock, expiry, suppliers, sales, alerts, and reports.</p>
      </section>

      <section className="row gy-4">
        <div className="col-lg-6">
          <div className="card shadow-sm border-0 h-100 p-4">
            <h4 className="fw-bold">Purpose</h4>
            <p className="text-muted">PharmaPredict simplifies pharmacy operations by consolidating medicine records, supplier details, sales tracking, and inventory reporting into one professional web platform.</p>
          </div>
        </div>
        <div className="col-lg-6">
          <div className="card shadow-sm border-0 h-100 p-4">
            <h4 className="fw-bold">Objectives</h4>
            <ul className="list-unstyled text-muted mb-0">
              <li className="mb-2">• Reduce stock shortages</li>
              <li className="mb-2">• Minimize expired medicine waste</li>
              <li className="mb-2">• Improve inventory visibility</li>
              <li className="mb-2">• Simplify medicine management</li>
              <li className="mb-2">• Improve supplier management</li>
              <li className="mb-2">• Generate timely reorder alerts</li>
              <li>• Improve operational efficiency</li>
            </ul>
          </div>
        </div>
      </section>
    </main>
    <Footer />
  </>
);

export default AboutPage;
