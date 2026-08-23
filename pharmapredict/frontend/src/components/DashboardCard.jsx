import React from 'react'

export default function DashboardCard({ icon, iconColor = 'blue', value, label, trend, trendDirection }) {
  return (
    <div className="stat-card">
      <div className={`stat-icon ${iconColor}`}>{icon}</div>
      <div className="stat-content">
        <div className="stat-value">{value ?? '—'}</div>
        <div className="stat-label">{label}</div>
        {trend != null && (
          <div className={`stat-trend ${trendDirection}`}>
            {trendDirection === 'up' ? '↑' : '↓'} {trend}
          </div>
        )}
      </div>
    </div>
  )
}
