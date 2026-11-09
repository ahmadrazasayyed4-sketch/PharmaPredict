import React, { useState, useEffect } from 'react'
import { Outlet } from 'react-router-dom'
import DashboardNavbar from './DashboardNavbar'
import Sidebar from './Sidebar'
import { alertService } from '../services/api'
import { useAuth } from '../context/AuthContext'

export default function DashboardLayout() {
  const { user } = useAuth()
  const [collapsed,  setCollapsed]  = useState(false)
  const [hidden,     setHidden]     = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [alertCount, setAlertCount] = useState(0)

  useEffect(() => {
    alertService.getAll({ status: 'unread', limit: 1 })
      .then(res => setAlertCount(res.data.unreadCount || 0))
      .catch(() => {})
  }, [])

  const handleMenuToggle = () => {
    const isMobile = window.innerWidth <= 768
    if (isMobile) setMobileOpen(o => !o)
    else           setHidden(h => !h)
  }

  return (
    <div className="dashboard-layout">
      <DashboardNavbar onMenuToggle={handleMenuToggle} alertCount={alertCount} />
      <Sidebar
        collapsed={collapsed}
        hidden={hidden}
        onToggle={() => setCollapsed(c => !c)}
        mobileOpen={mobileOpen}
        onMobileClose={() => setMobileOpen(false)}
        alertCount={alertCount}
        userRole={user?.role}
      />
      <main className={`dashboard-main ${collapsed ? 'sidebar-collapsed' : ''} ${hidden ? 'sidebar-hidden' : ''}`}>
        <Outlet />
      </main>
    </div>
  )
}
