import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Eye, EyeOff, Activity, Pill, Package, Bell } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'

const ROLES = ['admin', 'pharmacist', 'manager', 'staff']

export default function RegisterPage() {
  const { register } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()

  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', confirmPassword: '', role: 'pharmacist' })
  const [showPass, setShowPass] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState({})

  const handleChange = e => {
    setForm(f => ({ ...f, [e.target.name]: e.target.value }))
    setErrors(er => ({ ...er, [e.target.name]: '' }))
  }

  const validate = () => {
    const err = {}
    if (!form.name.trim()) err.name = 'Name is required'
    if (!form.email.trim()) err.email = 'Email is required'
    else if (!/\S+@\S+\.\S+/.test(form.email)) err.email = 'Invalid email address'
    if (!form.phone.trim()) err.phone = 'Phone is required'
    if (!form.password) err.password = 'Password is required'
    else if (form.password.length < 8) err.password = 'Password must be at least 8 characters'
    else if (!/[A-Z]/.test(form.password)) err.password = 'Password must contain at least 1 uppercase letter'
    else if (!/\d/.test(form.password)) err.password = 'Password must contain at least 1 number'
    else if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(form.password)) err.password = 'Password must contain at least 1 special character'
    if (form.password !== form.confirmPassword) err.confirmPassword = 'Passwords do not match'
    return err
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const err = validate()
    if (Object.keys(err).length) { setErrors(err); return }
    setLoading(true)
    try {
      await register({ name: form.name, email: form.email, phone: form.phone, password: form.password, role: form.role })
      toast.success('Account created successfully!')
      navigate('/dashboard')
    } catch (err) {
      const msg = err.response?.data?.message || err.message || 'Registration failed. Try again.'
      setErrors({ general: msg })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-layout">
      <div className="auth-left">
        <div className="auth-left-content">
          <div className="auth-left-logo">
            <div className="logo-icon"><Activity size={24} color="white" /></div>
            <div className="logo-name">PharmaPredict</div>
          </div>
          <h2 className="auth-left-title">Start managing your pharmacy smarter</h2>
          <p className="auth-left-desc">Create your account and get full access to the pharmacy inventory management platform.</p>
          <div className="auth-left-features">
            {[
              { icon: Pill, label: 'Medicine catalogue with full details' },
              { icon: Package, label: 'Real-time stock monitoring' },
              { icon: Bell, label: 'Automated alerts and notifications' },
            ].map(item => (
              <div key={item.label} className="auth-left-feature">
                <div className="auth-left-feature-icon"><item.icon size={14} color="white" /></div>
                <span>{item.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="auth-right">
        <div className="auth-form-wrapper animate-fade-in">
          <div className="auth-form-header">
            <h1 className="auth-form-title">Create account</h1>
            <p className="auth-form-subtitle">Set up your PharmaPredict account</p>
          </div>

          {errors.general && (
            <div className="alert alert-danger"><span>{errors.general}</span></div>
          )}

          <form onSubmit={handleSubmit} noValidate>
            <div className="form-group">
              <label className="form-label" htmlFor="name">Full Name <span className="required">*</span></label>
              <input id="name" name="name" type="text" className={`form-control ${errors.name ? 'is-invalid' : ''}`} placeholder="Your full name" value={form.name} onChange={handleChange} required />
              {errors.name && <span className="form-error">{errors.name}</span>}
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label" htmlFor="email">Email <span className="required">*</span></label>
                <input id="email" name="email" type="email" className={`form-control ${errors.email ? 'is-invalid' : ''}`} placeholder="you@example.com" value={form.email} onChange={handleChange} required />
                {errors.email && <span className="form-error">{errors.email}</span>}
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="phone">Phone <span className="required">*</span></label>
                <input id="phone" name="phone" type="tel" className={`form-control ${errors.phone ? 'is-invalid' : ''}`} placeholder="+91 98765 43210" value={form.phone} onChange={handleChange} required />
                {errors.phone && <span className="form-error">{errors.phone}</span>}
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="role">Role <span className="required">*</span></label>
              <select id="role" name="role" className="form-control" value={form.role} onChange={handleChange}>
                {ROLES.map(r => <option key={r} value={r}>{r.charAt(0).toUpperCase() + r.slice(1)}</option>)}
              </select>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label" htmlFor="password">Password <span className="required">*</span></label>
                <div className="input-group has-right">
                  <input id="password" name="password" type={showPass ? 'text' : 'password'} className={`form-control ${errors.password ? 'is-invalid' : ''}`} placeholder="Min 8 characters" value={form.password} onChange={handleChange} required />
                  <button type="button" className="input-icon-right" onClick={() => setShowPass(v => !v)}>{showPass ? <EyeOff size={16} /> : <Eye size={16} />}</button>
                </div>
                {errors.password && <span className="form-error">{errors.password}</span>}
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="confirmPassword">Confirm Password <span className="required">*</span></label>
                <div className="input-group has-right">
                  <input id="confirmPassword" name="confirmPassword" type={showConfirm ? 'text' : 'password'} className={`form-control ${errors.confirmPassword ? 'is-invalid' : ''}`} placeholder="Repeat password" value={form.confirmPassword} onChange={handleChange} required />
                  <button type="button" className="input-icon-right" onClick={() => setShowConfirm(v => !v)}>{showConfirm ? <EyeOff size={16} /> : <Eye size={16} />}</button>
                </div>
                {errors.confirmPassword && <span className="form-error">{errors.confirmPassword}</span>}
              </div>
            </div>

            <button type="submit" className="btn btn-primary w-full" style={{ marginTop: 8, padding: '11px' }} disabled={loading}>
              {loading ? <><span className="spinner spinner-sm spinner-inline" /> Creating account…</> : 'Create Account'}
            </button>
          </form>

          <div className="auth-footer">
            Already have an account?{' '}
            <Link to="/login" style={{ fontWeight: 600 }}>Sign in</Link>
          </div>
        </div>
      </div>
    </div>
  )
}
