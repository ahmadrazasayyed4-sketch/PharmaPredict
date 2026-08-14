import React, { useState } from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

const ContactPage = () => {
  const [formData, setFormData] = useState({ name: '', email: '', phone: '', subject: '', message: '' });
  const [submitted, setSubmitted] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <>
      <Navbar />
      <main className="container py-5">
        <section className="text-center mb-5">
          <p className="text-uppercase text-primary fw-semibold mb-2">Contact</p>
          <h1 className="fw-bold">Get in touch with PharmaPredict</h1>
          <p className="text-muted">Reach out for product inquiries, support, or pharmacy inventory management questions.</p>
        </section>

        <div className="row gy-4">
          <div className="col-lg-6">
            <div className="card border-0 shadow-sm p-4 h-100">
              <h5>Contact Information</h5>
              <p className="text-muted">Email: support@pharmapredict.com</p>
              <p className="text-muted">Phone: +1 (555) 123-4567</p>
              <p className="text-muted">Address: 123 Health Lane, Cityville</p>
              <p className="text-muted">Business Hours: Mon - Fri, 9:00 AM - 6:00 PM</p>
            </div>
          </div>
          <div className="col-lg-6">
            <div className="card border-0 shadow-sm p-4 h-100">
              <h5>Send a Message</h5>
              <form onSubmit={handleSubmit}>
                {['name', 'email', 'phone', 'subject'].map((field) => (
                  <div key={field} className="mb-3">
                    <label className="form-label text-capitalize">{field}</label>
                    <input
                      type={field === 'email' ? 'email' : 'text'}
                      name={field}
                      className="form-control"
                      value={formData[field]}
                      onChange={handleChange}
                      required
                    />
                  </div>
                ))}
                <div className="mb-3">
                  <label className="form-label">Message</label>
                  <textarea
                    name="message"
                    className="form-control"
                    rows="5"
                    value={formData.message}
                    onChange={handleChange}
                    required
                  ></textarea>
                </div>
                <button type="submit" className="btn btn-primary">Send Message</button>
                {submitted && <p className="text-success mt-3">Message submitted successfully.</p>}
              </form>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
};

export default ContactPage;
