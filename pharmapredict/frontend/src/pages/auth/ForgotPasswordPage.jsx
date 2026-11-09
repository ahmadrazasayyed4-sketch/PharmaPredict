import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { Activity, Mail, ArrowLeft } from 'lucide-react'
import api from '../../services/api'

export default function ForgotPasswordPage() {
  const [email,     setEmail]     = useState('')
  const [loading,   setLoading]   = useState(false)
  const [sent,      setSent]      = useState(false)
  const [error,     setError]     = useState('')
  const [devToken,  setDevToken]  = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!email) { setError('Please enter your email'); return }
    setError('')
    setLoading(true)
    try {
      const res = await api.post('/auth/forgot-password', { email })
      setSent(true)
      // Development only: show token for testing without email server
      if (res.data.resetToken) setDevToken(res.data.resetToken)
    } catch (err) {
      setError(err.response?.data?.message || 'Request failed. Please try again.')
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
          <h2 className="auth-left-title">Reset Your Password</h2>
          <p className="auth-left-desc">
            Enter your registered email and we'll send you a link to reset your password.
          </p>
        </div>
      </div>

      <div className="auth-right">
        <div className="auth-form-wrapper animate-fade-in">
          <Link to="/login" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: 'var(--text-muted)', fontSize: 'var(--font-size-sm)', marginBottom: 24, textDecoration: 'none' }}>
            <ArrowLeft size={14} /> Back to Sign In
          </Link>

          <div className="auth-form-header">
            <h1 className="auth-form-title">Forgot Password</h1>
            <p className="auth-form-subtitle">We'll send a reset link to your email</p>
          </div>

          {sent ? (
            <div>
              <div className="alert alert-success">
                <Mail size={16} />
                <span>If that email is registered, a reset link has been sent. Check your inbox.</span>
              </div>
              {devToken && (
                <div className="alert alert-info" style={{ marginTop: 8 }}>
                  <div>
                    <strong>Dev Mode — Reset Token:</strong>
                    <div style={{ fontFamily: 'monospace', wordBreak: 'break-all', marginTop: 4, fontSize: 'var(--font-size-xs)' }}>
                      {devToken}
                    </div>
                    <Link to={`/reset-password/${devToken}`} style={{ display: 'inline-block', marginTop: 8, fontSize: 'var(--font-size-xs)' }}>
                      → Go to Reset Page
                    </Link>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <>
              {error && <div className="alert alert-danger"><span>{error}</span></div>}
              <form onSubmit={handleSubmit}>
                <div className="form-group">
                  <label className="form-label" htmlFor="email">Email Address <span className="required">*</span></label>
                  <input
                    id="email" type="email" className="form-control"
                    placeholder="you@example.com"
                    value={email} onChange={e => setEmail(e.target.value)}
                    autoComplete="email" required
                  />
                </div>
                <button type="submit" className="btn btn-primary w-full" style={{ padding: '11px' }} disabled={loading}>
                  {loading ? <><span className="spinner spinner-sm spinner-inline" /> Sending…</> : 'Send Reset Link'}
                </button>
              </form>
            </>
          )}

          <div className="auth-footer">
            Remember your password?{' '}
            <Link to="/login" style={{ fontWeight: 600 }}>Sign in</Link>
          </div>
        </div>
      </div>
    </div>
  )
}
