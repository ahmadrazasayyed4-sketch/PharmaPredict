import React, { useState, useEffect } from 'react'
import { Outlet } from 'react-router-dom'
import DashboardNavbar from './DashboardNavbar'
import Sidebar from './Sidebar'
import { alertService } from '../services/api'

export default function DashboardLayout() {
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [alertCount, setAlertCount] = useState(0)

  useEffect(() => {
    alertService.getAll({ status: 'unread', limit: 1 })
      .then(res => setAlertCount(res.data.unreadCount || 0))
      .catch(() => {})
  }, [])

  return (
    <div className="dashboard-layout">
      <DashboardNavbar
        onMenuToggle={() => setMobileOpen(o => !o)}
        alertCount={alertCount}
      />
      <Sidebar
        collapsed={collapsed}
        onToggle={() => setCollapsed(c => !c)}
        mobileOpen={mobileOpen}
        onMobileClose={() => setMobileOpen(false)}
        alertCount={alertCount}
      />
      <main className={`dashboard-main ${collapsed ? 'sidebar-collapsed' : ''}`}>
        <Outlet />
      </main>
    </div>
  )
}
