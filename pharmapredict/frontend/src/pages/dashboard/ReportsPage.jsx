import React, { useState } from 'react'
import { FileText, Download, Filter, BarChart2, ShoppingCart, ShoppingBag, Calendar, Truck, AlertTriangle } from 'lucide-react'
import { reportService } from '../../services/api'
import { useToast } from '../../context/ToastContext'
import LoadingSpinner from '../../components/LoadingSpinner'

const REPORTS = [
  { id: 'inventory', title: 'Inventory Report', desc: 'Current stock levels for all medicines', icon: BarChart2, color: '#2563eb', fn: 'getInventory' },
  { id: 'sales', title: 'Sales Report', desc: 'All sales transactions and revenue', icon: ShoppingCart, color: '#16a34a', fn: 'getSales' },
  { id: 'purchases', title: 'Purchase Report', desc: 'All medicine purchases from suppliers', icon: ShoppingBag, color: '#0891b2', fn: 'getPurchases' },
  { id: 'expiry', title: 'Expiry Report', desc: 'Medicines by expiry status', icon: Calendar, color: '#d97706', fn: 'getExpiry' },
  { id: 'suppliers', title: 'Supplier Report', desc: 'Supplier details and activity', icon: Truck, color: '#7c3aed', fn: 'getSuppliers' },
  { id: 'low-stock', title: 'Low Stock Report', desc: 'Medicines below minimum stock', icon: AlertTriangle, color: '#dc2626', fn: 'getLowStock' },
]

export default function ReportsPage() {
  const toast = useToast()
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')
  const [loading, setLoading] = useState({})
  const [reportData, setReportData] = useState({})

  const generateReport = async (report) => {
    setLoading(prev => ({ ...prev, [report.id]: true }))
    try {
      const res = await reportService[report.fn]({ dateFrom, dateTo })
      setReportData(prev => ({ ...prev, [report.id]: res.data }))
      toast.success(`${report.title} generated`)
    } catch {
      toast.error(`Failed to generate ${report.title}`)
    } finally {
      setLoading(prev => ({ ...prev, [report.id]: false }))
    }
  }

  const exportCSV = (report) => {
    const data = reportData[report.id]
    if (!data || !data.length) { toast.warning('Generate the report first'); return }
    const keys = Object.keys(data[0])
    const csv = [keys.join(','), ...data.map(row => keys.map(k => `"${row[k] ?? ''}"`).join(','))].join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${report.id}-report-${new Date().toISOString().slice(0, 10)}.csv`
    a.click()
    URL.revokeObjectURL(url)
    toast.success('CSV exported')
  }

  const exportPDF = (report) => {
    toast.info('PDF export requires a PDF library — connect to backend for full support')
  }

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <div className="page-header-row">
          <div><h1>Reports</h1><p>Generate and export business reports</p></div>
        </div>
      </div>

      {/* Filters */}
      <div className="card" style={{ marginBottom: 'var(--space-5)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
          <Filter size={16} style={{ color: 'var(--text-muted)' }} />
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <label style={{ fontSize: 'var(--font-size-sm)', color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>From:</label>
            <input type="date" className="filter-select" value={dateFrom} onChange={e => setDateFrom(e.target.value)} />
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <label style={{ fontSize: 'var(--font-size-sm)', color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>To:</label>
            <input type="date" className="filter-select" value={dateTo} onChange={e => setDateTo(e.target.value)} />
          </div>
          <button className="btn btn-secondary btn-sm" onClick={() => { setDateFrom(''); setDateTo('') }}>Clear</button>
        </div>
      </div>

      {/* Report Cards */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {REPORTS.map(report => (
          <div key={report.id} className="report-card">
            <div className="report-card-left">
              <div className="report-card-icon" style={{ background: `${report.color}18`, color: report.color }}>
                <report.icon size={20} />
              </div>
              <div>
                <div className="report-card-title">{report.title}</div>
                <div className="report-card-desc">{report.desc}</div>
                {reportData[report.id] && (
                  <div style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-success)', marginTop: 4 }}>
                    ✓ {Array.isArray(reportData[report.id]) ? reportData[report.id].length : 0} records loaded
                  </div>
                )}
              </div>
            </div>
            <div className="report-card-actions">
              <button
                className="btn btn-primary btn-sm"
                onClick={() => generateReport(report)}
                disabled={loading[report.id]}
              >
                {loading[report.id] ? <LoadingSpinner size="sm" /> : <FileText size={14} />}
                Generate
              </button>
              <button className="btn btn-secondary btn-sm" onClick={() => exportCSV(report)} title="Export CSV">
                <Download size={14} /> CSV
              </button>
              <button className="btn btn-secondary btn-sm" onClick={() => exportPDF(report)} title="Export PDF">
                <Download size={14} /> PDF
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Preview */}
      {Object.entries(reportData).map(([id, data]) => {
        if (!data || !data.length) return null
        const report = REPORTS.find(r => r.id === id)
        const keys = Object.keys(data[0]).slice(0, 6)
        return (
          <div key={id} className="table-container" style={{ marginTop: 20 }}>
            <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border-color)', fontWeight: 600 }}>
              {report?.title} Preview
            </div>
            <div className="table-scroll-wrapper">
              <table>
                <thead>
                  <tr>{keys.map(k => <th key={k}>{k}</th>)}</tr>
                </thead>
                <tbody>
                  {data.slice(0, 10).map((row, i) => (
                    <tr key={i}>
                      {keys.map(k => <td key={k} style={{ color: 'var(--text-secondary)', maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis' }}>{String(row[k] ?? '—')}</td>)}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {data.length > 10 && (
              <div style={{ padding: '12px 20px', color: 'var(--text-muted)', fontSize: 'var(--font-size-sm)' }}>
                Showing first 10 of {data.length} records. Export for full data.
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}
