import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import {
  Pill, Package, AlertTriangle, Calendar, XCircle,
  Truck, ShoppingCart, TrendingUp, ArrowRight
} from 'lucide-react'
import {
  Chart as ChartJS, CategoryScale, LinearScale, PointElement,
  LineElement, BarElement, ArcElement, Title, Tooltip, Legend, Filler
} from 'chart.js'
import { Line, Bar, Doughnut } from 'react-chartjs-2'
import DashboardCard from '../../components/DashboardCard'
import LoadingSpinner from '../../components/LoadingSpinner'
import StatusBadge from '../../components/StatusBadge'
import { dashboardService } from '../../services/api'
import { useTheme } from '../../context/ThemeContext'

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, ArcElement, Title, Tooltip, Legend, Filler)

// Fallback demo data when backend is not connected
const DEMO_STATS = {
  totalMedicines: 248, totalStock: 15420, lowStock: 12, expiringMedicines: 8,
  outOfStock: 3, totalSuppliers: 24, todaySales: 24580, monthlySales: 342000,
  recentSales: [
    { invoiceNumber: 'INV-001', customer: { name: 'John Doe' }, totalAmount: 1250, paymentStatus: 'Paid', date: new Date().toISOString() },
    { invoiceNumber: 'INV-002', customer: { name: 'Jane Smith' }, totalAmount: 840, paymentStatus: 'Pending', date: new Date().toISOString() },
    { invoiceNumber: 'INV-003', customer: { name: 'Raj Kumar' }, totalAmount: 2100, paymentStatus: 'Paid', date: new Date().toISOString() },
  ],
  salesChart: {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul'],
    data: [180000, 220000, 195000, 280000, 310000, 265000, 342000]
  },
  stockChart: {
    labels: ['Antibiotics', 'Vitamins', 'Painkillers', 'Antacids', 'BP Meds', 'Diabetes'],
    data: [450, 320, 280, 190, 410, 260]
  },
  categoryChart: {
    labels: ['Antibiotics', 'Vitamins', 'Painkillers', 'Antacids', 'Others'],
    data: [35, 22, 18, 14, 11]
  },
  expiryChart: {
    labels: ['Active', 'Expiring Soon', 'Expired'],
    data: [218, 21, 9]
  }
}

export default function DashboardPage() {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const { theme } = useTheme()

  useEffect(() => {
    dashboardService.getStats()
      .then(res => setStats(res.data))
      .catch(() => setStats(DEMO_STATS))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <LoadingSpinner fullPage />

  const s = stats || DEMO_STATS
  const isDark = theme === 'dark'
  const gridColor = isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.05)'
  const textColor = isDark ? '#94a3b8' : '#6b7280'

  const chartDefaults = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: { mode: 'index', intersect: false }
    },
  }

  const salesChartData = {
    labels: s.salesChart?.labels || [],
    datasets: [{
      label: 'Sales (₹)',
      data: s.salesChart?.data || [],
      borderColor: '#2563eb',
      backgroundColor: isDark ? 'rgba(37,99,235,0.15)' : 'rgba(37,99,235,0.08)',
      fill: true,
      tension: 0.4,
      borderWidth: 2,
      pointRadius: 4,
      pointBackgroundColor: '#2563eb',
    }]
  }

  const stockChartData = {
    labels: s.stockChart?.labels || [],
    datasets: [{
      label: 'Stock Units',
      data: s.stockChart?.data || [],
      backgroundColor: [
        'rgba(37,99,235,0.8)', 'rgba(8,145,178,0.8)', 'rgba(22,163,74,0.8)',
        'rgba(217,119,6,0.8)', 'rgba(220,38,38,0.8)', 'rgba(124,58,237,0.8)'
      ],
      borderRadius: 6,
      borderWidth: 0,
    }]
  }

  const categoryChartData = {
    labels: s.categoryChart?.labels || [],
    datasets: [{
      data: s.categoryChart?.data || [],
      backgroundColor: ['#2563eb','#0891b2','#16a34a','#d97706','#7c3aed'],
      borderWidth: 0,
      hoverOffset: 4,
    }]
  }

  const expiryChartData = {
    labels: s.expiryChart?.labels || [],
    datasets: [{
      data: s.expiryChart?.data || [],
      backgroundColor: ['#16a34a','#d97706','#dc2626'],
      borderWidth: 0,
      hoverOffset: 4,
    }]
  }

  const axisOptions = {
    grid: { color: gridColor },
    ticks: { color: textColor, font: { size: 11 } }
  }

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <div className="page-header-row">
          <div>
            <h1>Dashboard</h1>
            <p>Overview of your pharmacy operations</p>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <Link to="/dashboard/medicines" className="btn btn-secondary btn-sm">View Medicines</Link>
            <Link to="/dashboard/sales" className="btn btn-primary btn-sm">New Sale</Link>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="stats-grid">
        <DashboardCard icon={<Pill size={22} />} iconColor="blue" value={s.totalMedicines} label="Total Medicines" />
        <DashboardCard icon={<Package size={22} />} iconColor="cyan" value={s.totalStock?.toLocaleString()} label="Total Stock Units" />
        <DashboardCard icon={<AlertTriangle size={22} />} iconColor="yellow" value={s.lowStock} label="Low Stock Medicines" />
        <DashboardCard icon={<Calendar size={22} />} iconColor="yellow" value={s.expiringMedicines} label="Expiring Medicines" />
        <DashboardCard icon={<XCircle size={22} />} iconColor="red" value={s.outOfStock} label="Out of Stock" />
        <DashboardCard icon={<Truck size={22} />} iconColor="purple" value={s.totalSuppliers} label="Total Suppliers" />
        <DashboardCard icon={<ShoppingCart size={22} />} iconColor="green" value={`₹${(s.todaySales || 0).toLocaleString()}`} label="Today's Sales" />
        <DashboardCard icon={<TrendingUp size={22} />} iconColor="blue" value={`₹${((s.monthlySales || 0) / 1000).toFixed(0)}K`} label="Monthly Sales" />
      </div>

      {/* Charts Row 1 */}
      <div className="charts-grid">
        <div className="chart-card">
          <div className="chart-card-header">
            <div>
              <div className="chart-card-title">Sales Overview</div>
              <div className="chart-card-subtitle">Monthly revenue trend</div>
            </div>
            <span className="badge badge-primary">Last 7 months</span>
          </div>
          <div className="chart-wrapper">
            <Line data={salesChartData} options={{ ...chartDefaults, scales: { x: axisOptions, y: { ...axisOptions, beginAtZero: true } } }} />
          </div>
        </div>

        <div className="chart-card">
          <div className="chart-card-header">
            <div>
              <div className="chart-card-title">Medicine Categories</div>
              <div className="chart-card-subtitle">Distribution by type</div>
            </div>
          </div>
          <div className="chart-wrapper">
            <Doughnut data={categoryChartData} options={{ ...chartDefaults, plugins: { ...chartDefaults.plugins, legend: { display: true, position: 'bottom', labels: { color: textColor, font: { size: 11 }, padding: 12, boxWidth: 12 } } } }} />
          </div>
        </div>
      </div>

      {/* Charts Row 2 */}
      <div className="charts-grid-3" style={{ marginBottom: 'var(--space-6)' }}>
        <div className="chart-card">
          <div className="chart-card-header">
            <div className="chart-card-title">Stock by Category</div>
          </div>
          <div className="chart-wrapper-sm">
            <Bar data={stockChartData} options={{ ...chartDefaults, scales: { x: { ...axisOptions, ticks: { ...axisOptions.ticks, maxRotation: 45 } }, y: { ...axisOptions, beginAtZero: true } } }} />
          </div>
        </div>

        <div className="chart-card">
          <div className="chart-card-header">
            <div className="chart-card-title">Expiry Status</div>
          </div>
          <div className="chart-wrapper-sm">
            <Doughnut data={expiryChartData} options={{ ...chartDefaults, plugins: { ...chartDefaults.plugins, legend: { display: true, position: 'bottom', labels: { color: textColor, font: { size: 11 }, padding: 10, boxWidth: 10 } } } }} />
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <span className="card-title">Quick Actions</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {[
              { to: '/dashboard/medicines', label: 'Add Medicine', color: '#2563eb' },
              { to: '/dashboard/sales', label: 'New Sale', color: '#16a34a' },
              { to: '/dashboard/purchases', label: 'Record Purchase', color: '#0891b2' },
              { to: '/dashboard/suppliers', label: 'Add Supplier', color: '#7c3aed' },
              { to: '/dashboard/reports', label: 'View Reports', color: '#374151' },
            ].map(item => (
              <Link key={item.to} to={item.to} className="btn btn-secondary" style={{ justifyContent: 'space-between', padding: '9px 14px', fontSize: 'var(--font-size-sm)' }}>
                <span style={{ color: item.color, fontWeight: 600 }}>{item.label}</span>
                <ArrowRight size={14} style={{ color: 'var(--text-muted)' }} />
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Sales */}
      <div className="card">
        <div className="card-header">
          <span className="card-title">Recent Sales</span>
          <Link to="/dashboard/sales" className="btn btn-ghost btn-sm">View all</Link>
        </div>
        <div className="table-scroll-wrapper">
          <table>
            <thead>
              <tr>
                <th>Invoice</th>
                <th>Customer</th>
                <th>Amount</th>
                <th>Status</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {(s.recentSales || []).map((sale, i) => (
                <tr key={i}>
                  <td style={{ fontFamily: 'monospace', fontSize: 'var(--font-size-xs)' }}>{sale.invoiceNumber}</td>
                  <td>{sale.customer?.name || '—'}</td>
                  <td style={{ fontWeight: 600 }}>₹{sale.totalAmount?.toLocaleString()}</td>
                  <td><StatusBadge status={sale.paymentStatus} /></td>
                  <td style={{ color: 'var(--text-muted)' }}>{new Date(sale.date).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
