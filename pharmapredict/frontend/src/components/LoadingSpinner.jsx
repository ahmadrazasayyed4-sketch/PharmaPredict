import React from 'react'

export default function LoadingSpinner({ size = 'default', fullPage = false }) {
  const cls = size === 'sm' ? 'spinner spinner-sm spinner-inline' : 'spinner'

  if (fullPage) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '60vh' }}>
        <div className={cls} />
      </div>
    )
  }
  return <div className={cls} />
}
