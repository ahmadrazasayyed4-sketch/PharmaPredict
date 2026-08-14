import React from 'react';
import { Link } from 'react-router-dom';

const Footer = () => (
  <footer className="footer py-5 bg-light mt-5">
    <div className="container">
      <div className="row">
        <div className="col-md-4 mb-4">
          <h5 className="fw-bold">PharmaPredict</h5>
          <p className="text-muted">Smart Pharmacy Inventory Management for modern medical stores.</p>
        </div>
        <div className="col-md-2 mb-4">
          <h6 className="fw-bold">Quick Links</h6>
          <ul className="list-unstyled">
            <li><Link to="/" className="text-muted">Home</Link></li>
            <li><Link to="/about" className="text-muted">About</Link></li>
            <li><Link to="/features" className="text-muted">Features</Link></li>
            <li><Link to="/contact" className="text-muted">Contact</Link></li>
          </ul>
        </div>
        <div className="col-md-2 mb-4">
          <h6 className="fw-bold">Resources</h6>
          <ul className="list-unstyled">
            <li><Link to="/login" className="text-muted">Login</Link></li>
            <li><Link to="/dashboard" className="text-muted">Dashboard</Link></li>
          </ul>
        </div>
        <div className="col-md-4 mb-4">
          <h6 className="fw-bold">Contact</h6>
          <p className="text-muted mb-1">support@pharmapredict.com</p>
          <p className="text-muted mb-1">+1 (555) 123-4567</p>
          <p className="text-muted">123 Health Lane, Cityville</p>
        </div>
      </div>
      <div className="text-center pt-3 border-top mt-3">
        <small className="text-muted">© 2026 PharmaPredict. All rights reserved.</small>
      </div>
    </div>
  </footer>
);

export default Footer;
