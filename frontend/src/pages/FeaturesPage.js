import React from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

const FeaturesPage = () => (
  <>
    <Navbar />
    <main className="container py-5">
      <section className="text-center mb-5">
        <p className="text-uppercase text-primary fw-semibold mb-2">Features</p>
        <h1 className="fw-bold">Powerful pharmacy inventory management tools</h1>
        <p className="lead text-muted">PharmaPredict includes the essential modules pharmacies need to track stock, manage suppliers, record sales, and generate reports.</p>
      </section>

      <section className="row g-4">
        {[
          { title: 'Medicine Management', description: 'Add, update, delete, and search medicine records with batch and expiry details.' },
          { title: 'Inventory Management', description: 'Track current stock, batch numbers, expiry dates, and stock status.' },
          { title: 'Supplier Management', description: 'Maintain supplier details and medicine supplier relationships.' },
          { title: 'Expiry Tracking', description: 'Monitor medicines approaching expiry and manage expiry status.' },
          { title: 'Low Stock Alerts', description: 'Automatically identify medicines below minimum stock levels.' },
          { title: 'Reorder Management', description: 'Identify medicines that need to be reordered quickly.' },
          { title: 'Sales Management', description: 'Record sales and update inventory quantities automatically.' },
          { title: 'Reports', description: 'Generate inventory, sales, expiry, and supplier reports for pharmacy operations.' },
        ].map((feature) => (
          <div key={feature.title} className="col-md-6 col-lg-4">
            <div className="card h-100 border-0 shadow-sm p-4">
              <h5>{feature.title}</h5>
              <p className="text-muted mb-0">{feature.description}</p>
            </div>
          </div>
        ))}
      </section>
    </main>
    <Footer />
  </>
);

export default FeaturesPage;
