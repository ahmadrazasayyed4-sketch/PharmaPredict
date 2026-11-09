import React, { useEffect, useState } from 'react'
import { Clock } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

/**
 * Shows a countdown warning 2 minutes before the access token expires.
 * Offers "Stay Logged In" (refresh) or "Log Out" actions.
 */
export default function SessionTimeoutModal() {
  const { sessionWarning, extendSession, logout } = useAuth()
  const [countdown, setCountdown] = useState(120) // 2 min in seconds

  useEffect(() => {
    if (!sessionWarning) { setCountdown(120); return }
    const interval = setInterval(() => {
      setCountdown(c => {
        if (c <= 1) { clearInterval(interval); return 0 }
        return c - 1
      })
    }, 1000)
    return () => clearInterval(interval)
  }, [sessionWarning])

  if (!sessionWarning) return null

  const mins = Math.floor(countdown / 60)
  const secs = String(countdown % 60).padStart(2, '0')

  return (
    <div className="modal-overlay" style={{ zIndex: 9999 }}>
      <div className="modal modal-sm animate-scale-in">
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Clock size={18} style={{ color: 'var(--color-warning)' }} />
            <span className="modal-title">Session Expiring Soon</span>
          </div>
        </div>
        <div className="modal-body" style={{ textAlign: 'center', padding: 'var(--space-6)' }}>
          <div style={{
            width: 72, height: 72, borderRadius: '50%',
            background: 'var(--color-warning-light)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            margin: '0 auto var(--space-4)',
          }}>
            <span style={{ fontSize: 28, fontWeight: 700, color: 'var(--color-warning)' }}>
              {mins}:{secs}
            </span>
          </div>
          <p style={{ color: 'var(--text-secondary)', fontSize: 'var(--font-size-sm)', lineHeight: 1.6 }}>
            Your session will expire in <strong>{mins}:{secs}</strong>.
            Would you like to stay logged in?
          </p>
        </div>
        <div className="modal-footer" style={{ justifyContent: 'center', gap: 12 }}>
          <button className="btn btn-secondary" onClick={logout}>Log Out</button>
          <button className="btn btn-primary"   onClick={extendSession}>Stay Logged In</button>
        </div>
      </div>
    </div>
  )
}
