import React, { useState } from 'react'
import { User, Shield, Bell, Palette, LogOut, Save, Eye, EyeOff } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useTheme } from '../../context/ThemeContext'
import { useToast } from '../../context/ToastContext'
import { authService } from '../../services/api'
import { useNavigate } from 'react-router-dom'

const NAV = [
  { id: 'profile', label: 'Profile', icon: User },
  { id: 'security', label: 'Security', icon: Shield },
  { id: 'theme', label: 'Appearance', icon: Palette },
  { id: 'notifications', label: 'Notifications', icon: Bell },
]

export default function SettingsPage() {
  const { user, logout, setUser } = useAuth()
  const { theme, setTheme } = useTheme()
  const toast = useToast()
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState('profile')
  const [profileForm, setProfileForm] = useState({ name: user?.name || '', email: user?.email || '', phone: user?.phone || '' })
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' })
  const [showPw, setShowPw] = useState({})
  const [loading, setLoading] = useState(false)
  const [notifications, setNotifications] = useState({ lowStock: true, expiryAlerts: true, outOfStock: true })

  const handleProfileSave = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await authService.updateProfile(profileForm)
      setUser(res.data.user)
      toast.success('Profile updated')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update profile')
    } finally { setLoading(false) }
  }

  const handlePasswordChange = async (e) => {
    e.preventDefault()
    if (pwForm.newPassword !== pwForm.confirmPassword) { toast.error('Passwords do not match'); return }
    if (pwForm.newPassword.length < 6) { toast.error('Password must be at least 6 characters'); return }
    setLoading(true)
    try {
      await authService.changePassword({ currentPassword: pwForm.currentPassword, newPassword: pwForm.newPassword })
      toast.success('Password changed successfully')
      setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' })
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to change password')
    } finally { setLoading(false) }
  }

  const handleLogout = () => {
    logout()
    navigate('/')
    toast.info('Logged out successfully')
  }

  const togglePw = (field) => setShowPw(p => ({ ...p, [field]: !p[field] }))

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <h1>Settings</h1>
        <p>Manage your account preferences</p>
      </div>

      <div className="settings-layout">
        {/* Nav */}
        <div className="card" style={{ height: 'fit-content', padding: 'var(--space-3)' }}>
          {NAV.map(item => (
            <button
              key={item.id}
              className={`settings-nav-item ${activeTab === item.id ? 'active' : ''}`}
              onClick={() => setActiveTab(item.id)}
            >
              <item.icon size={16} />
              {item.label}
            </button>
          ))}
          <hr style={{ margin: '8px 0', border: 'none', borderTop: '1px solid var(--border-color)' }} />
          <button className="settings-nav-item" style={{ color: 'var(--color-danger)' }} onClick={handleLogout}>
            <LogOut size={16} />
            Logout
          </button>
        </div>

        {/* Content */}
        <div>
          {activeTab === 'profile' && (
            <div className="card">
              <div className="settings-section-title">Profile Information</div>
              <div className="settings-section-desc">Update your personal details</div>
              <form onSubmit={handleProfileSave}>
                {/* Avatar placeholder */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 'var(--space-5)' }}>
                  <div style={{ width: 64, height: 64, borderRadius: '50%', background: 'linear-gradient(135deg, var(--color-primary), var(--color-secondary))', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 'var(--font-size-xl)', fontWeight: 700 }}>
                    {user?.name?.slice(0,2).toUpperCase() || 'U'}
                  </div>
                  <div>
                    <div style={{ fontWeight: 600 }}>{user?.name}</div>
                    <div style={{ color: 'var(--text-muted)', fontSize: 'var(--font-size-sm)' }}>{user?.role}</div>
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Full Name</label>
                    <input className="form-control" value={profileForm.name} onChange={e => setProfileForm(f => ({ ...f, name: e.target.value }))} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Email</label>
                    <input type="email" className="form-control" value={profileForm.email} onChange={e => setProfileForm(f => ({ ...f, email: e.target.value }))} />
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Phone</label>
                  <input className="form-control" value={profileForm.phone} onChange={e => setProfileForm(f => ({ ...f, phone: e.target.value }))} />
                </div>
                <button type="submit" className="btn btn-primary" disabled={loading}>
                  {loading ? <span className="spinner spinner-sm spinner-inline" /> : <Save size={14} />}
                  Save Changes
                </button>
              </form>
            </div>
          )}

          {activeTab === 'security' && (
            <div className="card">
              <div className="settings-section-title">Change Password</div>
              <div className="settings-section-desc">Ensure your account uses a strong, unique password</div>
              <form onSubmit={handlePasswordChange} style={{ maxWidth: 400 }}>
                {['currentPassword', 'newPassword', 'confirmPassword'].map(field => (
                  <div className="form-group" key={field}>
                    <label className="form-label">
                      {field === 'currentPassword' ? 'Current Password' : field === 'newPassword' ? 'New Password' : 'Confirm New Password'}
                    </label>
                    <div className="input-group has-right">
                      <input
                        type={showPw[field] ? 'text' : 'password'}
                        className="form-control"
                        value={pwForm[field]}
                        onChange={e => setPwForm(f => ({ ...f, [field]: e.target.value }))}
                        placeholder="••••••••"
                      />
                      <button type="button" className="input-icon-right" onClick={() => togglePw(field)}>
                        {showPw[field] ? <EyeOff size={14} /> : <Eye size={14} />}
                      </button>
                    </div>
                  </div>
                ))}
                <button type="submit" className="btn btn-primary" disabled={loading}>
                  {loading ? <span className="spinner spinner-sm spinner-inline" /> : <Shield size={14} />}
                  Update Password
                </button>
              </form>
            </div>
          )}

          {activeTab === 'theme' && (
            <div className="card">
              <div className="settings-section-title">Appearance</div>
              <div className="settings-section-desc">Choose how PharmaPredict looks for you</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12, maxWidth: 480 }}>
                {[
                  { value: 'light', label: 'Light', desc: 'Clean white background, optimized for daylight use' },
                  { value: 'dark', label: 'Dark', desc: 'Dark background, easy on the eyes in low light' },
                  { value: 'system', label: 'System', desc: 'Follow your device\'s system preference' },
                ].map(opt => (
                  <div
                    key={opt.value}
                    onClick={() => setTheme(opt.value)}
                    style={{
                      display: 'flex', alignItems: 'center', gap: 16, padding: '16px', borderRadius: 'var(--border-radius-lg)', border: `2px solid ${theme === opt.value ? 'var(--color-primary)' : 'var(--border-color)'}`, cursor: 'pointer', background: theme === opt.value ? 'var(--color-primary-50)' : 'var(--bg-primary)', transition: 'all var(--transition)'
                    }}
                  >
                    <div style={{ width: 18, height: 18, borderRadius: '50%', border: `2px solid ${theme === opt.value ? 'var(--color-primary)' : 'var(--border-color)'}`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      {theme === opt.value && <div style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--color-primary)' }} />}
                    </div>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: 'var(--font-size-sm)' }}>{opt.label}</div>
                      <div style={{ fontSize: 'var(--font-size-xs)', color: 'var(--text-muted)' }}>{opt.desc}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'notifications' && (
            <div className="card">
              <div className="settings-section-title">Notification Preferences</div>
              <div className="settings-section-desc">Choose which alerts to receive</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16, maxWidth: 480 }}>
                {[
                  { key: 'lowStock', label: 'Low Stock Alerts', desc: 'Get notified when medicine quantity falls below minimum stock' },
                  { key: 'expiryAlerts', label: 'Expiry Alerts', desc: 'Get notified when medicines are approaching their expiry date' },
                  { key: 'outOfStock', label: 'Out of Stock Alerts', desc: 'Get notified when a medicine is completely out of stock' },
                ].map(item => (
                  <div key={item.key} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px', borderRadius: 'var(--border-radius-lg)', border: '1px solid var(--border-color)' }}>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: 'var(--font-size-sm)' }}>{item.label}</div>
                      <div style={{ fontSize: 'var(--font-size-xs)', color: 'var(--text-muted)', marginTop: 2 }}>{item.desc}</div>
                    </div>
                    <div
                      onClick={() => setNotifications(n => ({ ...n, [item.key]: !n[item.key] }))}
                      style={{
                        width: 44, height: 24, borderRadius: 99, background: notifications[item.key] ? 'var(--color-primary)' : 'var(--color-gray-300)', cursor: 'pointer', transition: 'background var(--transition)', position: 'relative', flexShrink: 0
                      }}
                    >
                      <div style={{ position: 'absolute', top: 3, left: notifications[item.key] ? 22 : 3, width: 18, height: 18, borderRadius: '50%', background: 'white', transition: 'left var(--transition)', boxShadow: '0 1px 3px rgba(0,0,0,0.2)' }} />
                    </div>
                  </div>
                ))}
              </div>
              <button className="btn btn-primary" style={{ marginTop: 20 }} onClick={() => toast.success('Notification preferences saved')}>
                <Save size={14} /> Save Preferences
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
