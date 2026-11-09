import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react'
import api from '../services/api'

const AuthContext = createContext(null)

// Access token expires in 15 min — warn user 2 min before
const WARN_BEFORE_MS  = 2 * 60 * 1000   // 2 min before expiry
const ACCESS_TTL_MS   = 15 * 60 * 1000  // must match backend JWT_ACCESS_EXPIRES

export function AuthProvider({ children }) {
  const [user,          setUser]          = useState(null)
  const [loading,       setLoading]       = useState(true)
  const [sessionWarning,setSessionWarning]= useState(false)

  const warnTimerRef    = useRef(null)
  const expireTimerRef  = useRef(null)
  const fetchedRef      = useRef(false)

  // ── Clear timers on unmount ─────────────────────────────────────────────
  const clearTimers = () => {
    clearTimeout(warnTimerRef.current)
    clearTimeout(expireTimerRef.current)
  }

  // ── Start session timers after login / token refresh ────────────────────
  const startSessionTimers = useCallback(() => {
    clearTimers()
    setSessionWarning(false)

    // Warn 2 min before expiry
    warnTimerRef.current = setTimeout(() => {
      setSessionWarning(true)
    }, ACCESS_TTL_MS - WARN_BEFORE_MS)

    // Auto-refresh token when it expires
    expireTimerRef.current = setTimeout(() => {
      api.post('/auth/refresh')
        .then(res => {
          const { token } = res.data
          localStorage.setItem('pharma_token', token)
          startSessionTimers()          // reset timers after refresh
          setSessionWarning(false)
        })
        .catch(() => {
          // Refresh token also expired — force logout
          logout()
        })
    }, ACCESS_TTL_MS)
  }, [])

  // ── Restore session on mount ────────────────────────────────────────────
  useEffect(() => {
    if (fetchedRef.current) return
    fetchedRef.current = true

    const storedToken = localStorage.getItem('pharma_token')
    if (!storedToken) { setLoading(false); return }

    api.get('/auth/me')
      .then(res => {
        setUser(res.data.user)
        startSessionTimers()
      })
      .catch(() => {
        localStorage.removeItem('pharma_token')
        setUser(null)
      })
      .finally(() => setLoading(false))

    return () => clearTimers()
  }, [startSessionTimers])

  // ── Login ───────────────────────────────────────────────────────────────
  const login = async (email, password) => {
    const res = await api.post('/auth/login', { email, password })
    const { token, user: userData } = res.data
    localStorage.setItem('pharma_token', token)
    setUser(userData)
    startSessionTimers()
    return userData
  }

  // ── Register ────────────────────────────────────────────────────────────
  const register = async (data) => {
    const res = await api.post('/auth/register', data)
    const { token, user: userData } = res.data
    localStorage.setItem('pharma_token', token)
    setUser(userData)
    startSessionTimers()
    return userData
  }

  // ── Logout ──────────────────────────────────────────────────────────────
  const logout = useCallback(() => {
    clearTimers()
    api.post('/auth/logout').catch(() => {})
    localStorage.removeItem('pharma_token')
    setUser(null)
    setSessionWarning(false)
  }, [])

  // ── Extend session (called when user clicks "Stay logged in") ───────────
  const extendSession = useCallback(async () => {
    try {
      const res = await api.post('/auth/refresh')
      const { token } = res.data
      localStorage.setItem('pharma_token', token)
      startSessionTimers()
      setSessionWarning(false)
    } catch {
      logout()
    }
  }, [startSessionTimers, logout])

  return (
    <AuthContext.Provider value={{
      user, loading, login, register, logout, setUser,
      sessionWarning, extendSession,
    }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
