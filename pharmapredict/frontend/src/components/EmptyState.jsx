import React from 'react'
import { PackageOpen } from 'lucide-react'

export default function EmptyState({ icon, title = 'No data found', description = '', action }) {
  return (
    <div className="empty-state">
      <div className="empty-state-icon">
        {icon || <PackageOpen size={28} />}
      </div>
      <div className="empty-state-title">{title}</div>
      {description && <p className="empty-state-desc">{description}</p>}
      {action && <div style={{ marginTop: '20px' }}>{action}</div>}
    </div>
  )
}
