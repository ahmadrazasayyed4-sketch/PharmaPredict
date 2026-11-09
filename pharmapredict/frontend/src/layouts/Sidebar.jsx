import React from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import {
  LayoutDashboard, Pill, Package, Truck, ShoppingCart,
  ShoppingBag, Bell, FileText, Settings, ChevronLeft, ChevronRight,
  TrendingUp, Users, UserCheck, ShoppingBag as POS
} from 'lucide-react'

const NAV_ITEMS = [
  { to: '/dashboard',            label: 'Dashboard',  icon: LayoutDashboard, end: true },
  { to: '/dashboard/medicines',  label: 'Medicines',  icon: Pill },
  { to: '/dashboard/inventory',  label: 'Inventory',  icon: Package },
  { to: '/dashboard/suppliers',  label: 'Suppliers',  icon: Truck },
  { to: '/dashboard/customers',  label: 'Customers',  icon: UserCheck },
  { to: '/dashboard/pos',        label: 'POS',        icon: ShoppingCart },
  { to: '/dashboard/sales',      label: 'Sales',      icon: ShoppingBag },
  { to: '/dashboard/purchases',  label: 'Purchases',  icon: ShoppingBag },
  { to: '/dashboard/alerts',     label: 'Alerts',     icon: Bell, badge: true },
  { to: '/dashboard/reports',    label: 'Reports',    icon: FileText },
  { to: '/dashboard/forecast',   label: 'AI Forecast',icon: TrendingUp },
  { to: '/dashboard/users',      label: 'Users',      icon: Users, adminOnly: true },
  { to: '/dashboard/settings',   label: 'Settings',   icon: Settings },
]

export default function Sidebar({ collapsed, hidden, onToggle, mobileOpen, onMobileClose, alertCount = 0, userRole }) {
  const location = useLocation()

  const visibleItems = NAV_ITEMS.filter(item => !item.adminOnly || userRole === 'admin')

  return (
    <>
      {mobileOpen && (
        <div className="sidebar-overlay" onClick={onMobileClose} />
      )}
      <aside className={`sidebar ${collapsed ? 'collapsed' : ''} ${mobileOpen ? 'mobile-open' : ''} ${hidden ? 'fully-hidden' : ''}`}>
        <nav className="sidebar-nav">
          <div className="sidebar-section">
            <div className="sidebar-section-label">Navigation</div>
            {visibleItems.map(item => {
              const Icon = item.icon
              const isActive = item.end
                ? location.pathname === item.to
                : location.pathname.startsWith(item.to)

              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={`sidebar-link ${isActive ? 'active' : ''}`}
                  onClick={onMobileClose}
                  title={collapsed ? item.label : undefined}
                >
                  <Icon size={18} className="link-icon" />
                  <span className="link-text">{item.label}</span>
                  {item.badge && alertCount > 0 && (
                    <span className="link-badge">{alertCount > 99 ? '99+' : alertCount}</span>
                  )}
                </NavLink>
              )
            })}
          </div>
        </nav>

        <div className="sidebar-footer">
          <button className="sidebar-collapse-btn" onClick={onToggle} title={collapsed ? 'Expand' : 'Collapse'}>
            {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
            <span className="collapse-btn-text">Collapse</span>
          </button>
        </div>
      </aside>
    </>
  )
}
