import React, { useState } from 'react'
import { Link, useParams, useNavigate } from 'react-router-dom'
import { Activity, Eye, EyeOff, CheckCircle } from 'lucide-react'
import api from '../../services/api'

export default function ResetPasswordPage() {
  const { token }  = useParams()
  const navigate   = useNavigate()

  const [form,      setForm]      = useState({ password: '', confirmPassword: '' })
  const [showPass,  setShowPass]  = useState(false)
  const [loading,   setLoading]   = useState(false)
  const [success,   setSuccess]   = useState(false)
  const [error,     setError]     = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match'); return
    }
    setError('')
    setLoading(true)
    try {
      await api.post('/auth/reset-password', { token, password: form.password })
      setSuccess(true)
      setTimeout(() => navigate('/login'), 3000)
    } catch (err) {
      setError(err.response?.data?.message || 'Reset failed. The link may have expired.')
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
          <h2 className="auth-left-title">Create a New Password</h2>
          <p className="auth-left-desc">
            Your new password must be at least 8 characters with 1 uppercase letter, 1 number, and 1 special character.
          </p>
        </div>
      </div>

      <div className="auth-right">
        <div className="auth-form-wrapper animate-fade-in">
          <div className="auth-form-header">
            <h1 className="auth-form-title">Reset Password</h1>
            <p className="auth-form-subtitle">Enter your new password below</p>
          </div>

          {success ? (
            <div className="alert alert-success" style={{ flexDirection: 'column', gap: 8 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <CheckCircle size={18} />
                <strong>Password reset successfully!</strong>
              </div>
              <div style={{ fontSize: 'var(--font-size-sm)' }}>Redirecting to login in 3 seconds…</div>
            </div>
          ) : (
            <>
              {error && <div className="alert alert-danger"><span>{error}</span></div>}
              <form onSubmit={handleSubmit} noValidate>
                <div className="form-group">
                  <label className="form-label">New Password <span className="required">*</span></label>
                  <div className="input-group has-right">
                    <input
                      type={showPass ? 'text' : 'password'}
                      className="form-control"
                      placeholder="Min 8 chars, 1 uppercase, 1 digit, 1 special"
                      value={form.password}
                      onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                      required
                    />
                    <button type="button" className="input-icon-right" onClick={() => setShowPass(v => !v)}>
                      {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Confirm Password <span className="required">*</span></label>
                  <input
                    type="password"
                    className="form-control"
                    placeholder="Repeat new password"
                    value={form.confirmPassword}
                    onChange={e => setForm(f => ({ ...f, confirmPassword: e.target.value }))}
                    required
                  />
                </div>
                <button type="submit" className="btn btn-primary w-full" style={{ padding: '11px' }} disabled={loading}>
                  {loading ? <><span className="spinner spinner-sm spinner-inline" /> Resetting…</> : 'Reset Password'}
                </button>
              </form>
            </>
          )}

          <div className="auth-footer">
            <Link to="/login" style={{ fontWeight: 600 }}>Back to Sign In</Link>
          </div>
        </div>
      </div>
    </div>
  )
}
