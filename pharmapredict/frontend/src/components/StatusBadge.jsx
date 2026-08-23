import React from 'react'

const STATUS_MAP = {
  'In Stock':      { cls: 'badge-success', dot: '#16a34a' },
  'Low Stock':     { cls: 'badge-warning', dot: '#d97706' },
  'Out of Stock':  { cls: 'badge-danger',  dot: '#dc2626' },
  'Expiring Soon': { cls: 'badge-warning', dot: '#d97706' },
  'Expired':       { cls: 'badge-danger',  dot: '#dc2626' },
  'Active':        { cls: 'badge-success', dot: '#16a34a' },
  'Inactive':      { cls: 'badge-gray',    dot: '#9ca3af' },
  'Paid':          { cls: 'badge-success', dot: '#16a34a' },
  'Pending':       { cls: 'badge-warning', dot: '#d97706' },
  'Partial':       { cls: 'badge-info',    dot: '#0284c7' },
  'Unread':        { cls: 'badge-warning', dot: '#d97706' },
  'Read':          { cls: 'badge-gray',    dot: '#9ca3af' },
  'low_stock':     { cls: 'badge-warning', dot: '#d97706' },
  'expiry_soon':   { cls: 'badge-warning', dot: '#d97706' },
  'expired':       { cls: 'badge-danger',  dot: '#dc2626' },
  'out_of_stock':  { cls: 'badge-danger',  dot: '#dc2626' },
}

export default function StatusBadge({ status }) {
  const config = STATUS_MAP[status] || { cls: 'badge-gray', dot: '#9ca3af' }
  return (
    <span className={`badge ${config.cls}`}>
      <span style={{ width: 6, height: 6, borderRadius: '50%', background: config.dot, flexShrink: 0 }} />
      {status}
    </span>
  )
}
