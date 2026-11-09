import React from 'react'

/**
 * Skeleton loader — drop-in replacement for spinners during data loading.
 *
 * Usage:
 *   <Skeleton />                        — single line
 *   <Skeleton width="60%" />            — specific width
 *   <Skeleton variant="rect" height={120} />  — block
 *   <SkeletonTable rows={5} cols={6} /> — full table
 */
export default function Skeleton({ width = '100%', height = 16, variant = 'line', style = {} }) {
  const baseStyle = {
    display:         'block',
    width,
    height,
    borderRadius:    variant === 'circle' ? '50%' : 6,
    background:      'linear-gradient(90deg, var(--bg-tertiary) 25%, var(--bg-secondary) 50%, var(--bg-tertiary) 75%)',
    backgroundSize:  '200% 100%',
    animation:       'skeleton-shimmer 1.4s infinite',
    ...style,
  }
  return <span style={baseStyle} aria-hidden="true" />
}

export function SkeletonTable({ rows = 5, cols = 5 }) {
  return (
    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
      <thead>
        <tr>
          {Array.from({ length: cols }).map((_, i) => (
            <th key={i} style={{ padding: '10px 16px', background: 'var(--bg-secondary)' }}>
              <Skeleton height={12} width="70%" />
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {Array.from({ length: rows }).map((_, r) => (
          <tr key={r} style={{ borderBottom: '1px solid var(--border-color)' }}>
            {Array.from({ length: cols }).map((_, c) => (
              <td key={c} style={{ padding: '12px 16px' }}>
                <Skeleton height={13} width={c === 0 ? '80%' : c === cols - 1 ? '50%' : '65%'} />
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  )
}

export function SkeletonCard() {
  return (
    <div className="stat-card" style={{ gap: 16 }}>
      <Skeleton variant="circle" width={44} height={44} />
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8 }}>
        <Skeleton height={24} width="50%" />
        <Skeleton height={11} width="70%" />
      </div>
    </div>
  )
}
