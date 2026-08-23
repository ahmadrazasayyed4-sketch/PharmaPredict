import React, { useState } from 'react'
import { Mail, Phone, MapPin, Send } from 'lucide-react'
import PublicLayout from '../../layouts/PublicLayout'

export default function ContactPage() {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' })
  const [sent, setSent] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleSubmit = (e) => {
    e.preventDefault()
    setLoading(true)
    setTimeout(() => { setLoading(false); setSent(true) }, 1200)
  }

  return (
    <PublicLayout>
      <section className="section" style={{ background: 'var(--bg-secondary)' }}>
        <div className="section-container section-center">
          <span className="section-tag">Contact</span>
          <h1 className="section-title">Get in Touch</h1>
          <p className="section-desc" style={{ margin: '0 auto' }}>
            Have a question about PharmaPredict? We're here to help. Reach out and we'll get back to you promptly.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="section-container">
          <div className="contact-wrapper">
            <div className="contact-info">
              <h2 className="contact-info-title">Let's talk</h2>
              <p className="contact-info-desc">
                Whether you need help setting up the system, have a feature request, or just want to learn more about PharmaPredict — our team is ready to assist.
              </p>
              <div className="contact-item">
                <div className="contact-item-icon"><Mail size={18} /></div>
                <div>
                  <div className="contact-item-label">Email</div>
                  <div className="contact-item-value">support@pharmapredict.com</div>
                </div>
              </div>
              <div className="contact-item">
                <div className="contact-item-icon"><Phone size={18} /></div>
                <div>
                  <div className="contact-item-label">Phone</div>
                  <div className="contact-item-value">+91 98765 43210</div>
                </div>
              </div>
              <div className="contact-item">
                <div className="contact-item-icon"><MapPin size={18} /></div>
                <div>
                  <div className="contact-item-label">Address</div>
                  <div className="contact-item-value">Bangalore, Karnataka, India</div>
                </div>
              </div>
            </div>

            <div className="card" style={{ padding: 32 }}>
              {sent ? (
                <div className="empty-state" style={{ padding: '40px 0' }}>
                  <div className="empty-state-icon" style={{ background: 'var(--color-success-light)', color: 'var(--color-success)' }}>
                    <Send size={28} />
                  </div>
                  <div className="empty-state-title">Message sent!</div>
                  <p className="empty-state-desc">Thank you for reaching out. We'll get back to you within 24 hours.</p>
                  <button className="btn btn-outline" style={{ marginTop: 16 }} onClick={() => { setSent(false); setForm({ name:'', email:'', subject:'', message:'' }) }}>Send another</button>
                </div>
              ) : (
                <form onSubmit={handleSubmit}>
                  <div className="form-row">
                    <div className="form-group">
                      <label className="form-label">Full Name <span className="required">*</span></label>
                      <input className="form-control" placeholder="Your name" value={form.name} onChange={e => setForm(f => ({...f, name: e.target.value}))} required />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Email <span className="required">*</span></label>
                      <input type="email" className="form-control" placeholder="you@example.com" value={form.email} onChange={e => setForm(f => ({...f, email: e.target.value}))} required />
                    </div>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Subject <span className="required">*</span></label>
                    <input className="form-control" placeholder="What's this about?" value={form.subject} onChange={e => setForm(f => ({...f, subject: e.target.value}))} required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Message <span className="required">*</span></label>
                    <textarea className="form-control" rows={5} placeholder="Tell us more..." value={form.message} onChange={e => setForm(f => ({...f, message: e.target.value}))} required />
                  </div>
                  <button type="submit" className="btn btn-primary w-full" disabled={loading}>
                    {loading ? <span className="spinner spinner-sm spinner-inline" /> : <Send size={15} />}
                    {loading ? 'Sending...' : 'Send Message'}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>
    </PublicLayout>
  )
}
