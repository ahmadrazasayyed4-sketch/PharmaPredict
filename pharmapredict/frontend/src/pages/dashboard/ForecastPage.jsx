import React, { useState, useEffect, useRef } from 'react'
import {
  TrendingUp, TrendingDown, Minus,
  AlertTriangle, RefreshCw, BarChart2
} from 'lucide-react'
import {
  Chart as ChartJS, CategoryScale, LinearScale, PointElement,
  LineElement, Title, Tooltip, Legend, Filler
} from 'chart.js'
import { Line } from 'react-chartjs-2'
import { forecastService } from '../../services/api'
import { useToast } from '../../context/ToastContext'
import { useTheme } from '../../context/ThemeContext'
import LoadingSpinner from '../../components/LoadingSpinner'

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler)

const PERIODS = [
  { label: '7 Days',  value: 7  },
  { label: '14 Days', value: 14 },
  { label: '30 Days', value: 30 },
  { label: '60 Days', value: 60 },
  { label: '90 Days', value: 90 },
]

export default function ForecastPage() {
  const toast            = useToast()
  const { theme }        = useTheme()
  const isDark           = theme === 'dark'
  const fetchedRef       = useRef(false)   // prevent double-fetch in StrictMode

  const [medicines,       setMedicines]       = useState([])
  const [medicinesLoading,setMedicinesLoading]= useState(true)
  const [serviceOffline,  setServiceOffline]  = useState(false)
  const [selectedId,      setSelectedId]      = useState('')
  const [selectedName,    setSelectedName]    = useState('')
  const [periods,         setPeriods]         = useState(30)
  const [forecast,        setForecast]        = useState(null)
  const [forecastLoading, setForecastLoading] = useState(false)

  const textColor = isDark ? '#94a3b8' : '#6b7280'
  const gridColor = isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.05)'

  // ── Load medicine list once ──────────────────────────────────────────────
  useEffect(() => {
    if (fetchedRef.current) return
    fetchedRef.current = true

    forecastService.getMedicines()
      .then(res => {
        setMedicines(res.data.medicines || [])
        setServiceOffline(false)
      })
      .catch(err => {
        if (err.response?.data?.offline) {
          setServiceOffline(true)
        } else {
          setServiceOffline(true)
        }
      })
      .finally(() => setMedicinesLoading(false))
  }, [])

  // ── Run forecast ─────────────────────────────────────────────────────────
  const runForecast = async (medId, medName, p) => {
    if (!medId) return
    setForecastLoading(true)
    setForecast(null)
    try {
      const res = await forecastService.predict(medId, p)
      setForecast(res.data)
    } catch (err) {
      if (err.response?.data?.offline) {
        setServiceOffline(true)
        toast.error('Forecast service is offline')
      } else {
        toast.error(err.response?.data?.message || 'Forecast failed. Please try again.')
      }
    } finally {
      setForecastLoading(false)
    }
  }

  const handleMedicineChange = (e) => {
    const id  = e.target.value
    const med = medicines.find(m => m.id === id)
    setSelectedId(id)
    setSelectedName(med?.name || '')
    setForecast(null)
    if (id) runForecast(id, med?.name, periods)
  }

  const handlePeriodsChange = (e) => {
    const p = Number(e.target.value)
    setPeriods(p)
    if (selectedId) runForecast(selectedId, selectedName, p)
  }

  // ── Build Chart.js dataset ───────────────────────────────────────────────
  const buildChartData = () => {
    if (!forecast || forecast.insufficient) return null

    const historical  = forecast.historical  || []
    const predictions = forecast.predictions || []
    if (!historical.length && !predictions.length) return null

    const histLabels = historical.map(h => h.date)
    const predLabels = predictions.map(p => p.date)
    const allLabels  = [...histLabels, ...predLabels]

    // Actual sales — null for future slots
    const actualData = [
      ...historical.map(h => h.quantity),
      ...predLabels.map(() => null),
    ]

    // Predicted line — bridge from last actual point into forecast
    const lastActual = historical.length > 0
      ? historical[historical.length - 1].quantity
      : null

    const predictedLine = [
      ...histLabels.map((_, i) =>
        i === histLabels.length - 1 ? lastActual : null
      ),
      ...predictions.map(p => p.predicted),
    ]

    // Confidence band arrays (same length as allLabels)
    const upperData = [
      ...histLabels.map(() => null),
      ...predictions.map(p => p.upper),
    ]
    const lowerData = [
      ...histLabels.map(() => null),
      ...predictions.map(p => p.lower),
    ]

    return {
      labels: allLabels,
      datasets: [
        // Dataset 0: upper bound (fill down to dataset 1)
        {
          label: 'Confidence Upper',
          data: upperData,
          borderColor: 'transparent',
          backgroundColor: isDark
            ? 'rgba(59,130,246,0.15)'
            : 'rgba(37,99,235,0.10)',
          fill: 1,           // fill down to dataset index 1
          pointRadius: 0,
          tension: 0.4,
          order: 3,
        },
        // Dataset 1: lower bound
        {
          label: 'Confidence Lower',
          data: lowerData,
          borderColor: 'transparent',
          backgroundColor: 'transparent',
          fill: false,
          pointRadius: 0,
          tension: 0.4,
          order: 3,
        },
        // Dataset 2: actual historical sales
        {
          label: 'Actual Sales (units)',
          data: actualData,
          borderColor: '#2563eb',
          backgroundColor: 'rgba(37,99,235,0.08)',
          fill: false,
          tension: 0.3,
          borderWidth: 2.5,
          pointRadius: 3,
          pointHoverRadius: 5,
          pointBackgroundColor: '#2563eb',
          spanGaps: false,
          order: 1,
        },
        // Dataset 3: predicted sales
        {
          label: 'Predicted Sales (units)',
          data: predictedLine,
          borderColor: '#16a34a',
          backgroundColor: 'rgba(22,163,74,0.08)',
          fill: false,
          tension: 0.4,
          borderWidth: 2.5,
          borderDash: [6, 4],
          pointRadius: 2,
          pointHoverRadius: 5,
          pointBackgroundColor: '#16a34a',
          spanGaps: true,
          order: 2,
        },
      ],
    }
  }

  const chartData = buildChartData()

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { mode: 'index', intersect: false },
    plugins: {
      legend: {
        display: true,
        position: 'top',
        labels: {
          color: textColor,
          font: { size: 12 },
          padding: 16,
          boxWidth: 14,
          filter: item =>
            !item.text.includes('Confidence Upper') &&
            !item.text.includes('Confidence Lower'),
        },
      },
      tooltip: {
        filter: item =>
          !item.dataset.label.includes('Confidence'),
        callbacks: {
          label: ctx =>
            ctx.parsed.y !== null
              ? ` ${ctx.dataset.label}: ${ctx.parsed.y.toFixed(1)} units`
              : null,
        },
      },
    },
    scales: {
      x: {
        grid:  { color: gridColor },
        ticks: { color: textColor, font: { size: 11 }, maxTicksLimit: 12, maxRotation: 45 },
      },
      y: {
        grid:       { color: gridColor },
        ticks:      { color: textColor, font: { size: 11 } },
        beginAtZero: true,
        title: { display: true, text: 'Units Sold', color: textColor, font: { size: 11 } },
      },
    },
  }

  // ── Helpers ───────────────────────────────────────────────────────────────
  const TrendIcon = ({ trend }) => {
    if (trend === 'increasing') return <TrendingUp  size={18} style={{ color: 'var(--color-success)' }} />
    if (trend === 'decreasing') return <TrendingDown size={18} style={{ color: 'var(--color-danger)'  }} />
    return <Minus size={18} style={{ color: 'var(--color-warning)' }} />
  }

  const trendColor = trend =>
    trend === 'increasing' ? 'var(--color-success)'
    : trend === 'decreasing' ? 'var(--color-danger)'
    : 'var(--color-warning)'

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <div className="animate-fade-in">

      {/* Header */}
      <div className="page-header">
        <div className="page-header-row">
          <div>
            <h1>AI Sales Forecast</h1>
            <p>Time-series demand prediction for medicines</p>
          </div>
          {selectedId && !forecastLoading && (
            <button
              className="btn btn-secondary btn-sm"
              onClick={() => runForecast(selectedId, selectedName, periods)}
            >
              <RefreshCw size={14} /> Refresh
            </button>
          )}
        </div>
      </div>

      {/* Offline warning */}
      {serviceOffline && (
        <div className="alert alert-warning" style={{ marginBottom: 'var(--space-5)' }}>
          <AlertTriangle size={16} style={{ flexShrink: 0 }} />
          <div>
            <strong>Forecast service is offline.</strong> Open a terminal and run:{' '}
            <code style={{ fontSize: 'var(--font-size-xs)', background: 'rgba(0,0,0,0.08)', padding: '2px 6px', borderRadius: 4 }}>
              cd pharmapredict/python_forecast &amp;&amp; python app.py
            </code>
          </div>
        </div>
      )}

      {/* Controls */}
      <div className="card" style={{ marginBottom: 'var(--space-5)' }}>
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 'var(--space-4)', flexWrap: 'wrap' }}>

          {/* Medicine dropdown */}
          <div style={{ flex: '1 1 260px' }}>
            <label className="form-label" style={{ marginBottom: 6, display: 'block' }}>
              Select Medicine
            </label>
            <select
              className="form-control"
              value={selectedId}
              onChange={handleMedicineChange}
              disabled={medicinesLoading || serviceOffline}
            >
              <option value="">
                {medicinesLoading ? 'Loading medicines…' : '— Choose a medicine —'}
              </option>
              {medicines.map(m => (
                <option key={m.id} value={m.id}>
                  {m.name}{m.genericName ? ` (${m.genericName})` : ''} — {m.category}
                </option>
              ))}
            </select>
          </div>

          {/* Period dropdown */}
          <div style={{ flex: '0 0 150px' }}>
            <label className="form-label" style={{ marginBottom: 6, display: 'block' }}>
              Forecast Period
            </label>
            <select
              className="form-control"
              value={periods}
              onChange={handlePeriodsChange}
              disabled={!selectedId || forecastLoading}
            >
              {PERIODS.map(p => (
                <option key={p.value} value={p.value}>{p.label}</option>
              ))}
            </select>
          </div>

        </div>
      </div>

      {/* Loading state */}
      {forecastLoading && (
        <div className="card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 60, gap: 'var(--space-4)' }}>
          <LoadingSpinner />
          <p style={{ color: 'var(--text-muted)', fontSize: 'var(--font-size-sm)' }}>
            Generating forecast for <strong>{selectedName}</strong>…
          </p>
        </div>
      )}

      {/* Insufficient data */}
      {!forecastLoading && forecast?.insufficient && (
        <div className="card" style={{ textAlign: 'center', padding: 48 }}>
          <div style={{ width: 56, height: 56, borderRadius: '50%', background: 'var(--color-warning-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto var(--space-4)' }}>
            <BarChart2 size={24} style={{ color: 'var(--color-warning)' }} />
          </div>
          <h3 style={{ color: 'var(--text-primary)', marginBottom: 'var(--space-2)' }}>Not Enough Data</h3>
          <p style={{ color: 'var(--text-secondary)', maxWidth: 420, margin: '0 auto', lineHeight: 1.6, fontSize: 'var(--font-size-sm)' }}>
            {forecast.message}
          </p>
          <div style={{ display: 'flex', gap: 'var(--space-8)', justifyContent: 'center', marginTop: 'var(--space-6)' }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: 'var(--font-size-3xl)', fontWeight: 700, color: 'var(--color-warning)' }}>
                {forecast.dataPoints}
              </div>
              <div style={{ fontSize: 'var(--font-size-xs)', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginTop: 4 }}>
                Days Available
              </div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: 'var(--font-size-3xl)', fontWeight: 700, color: 'var(--color-primary)' }}>
                {forecast.required}
              </div>
              <div style={{ fontSize: 'var(--font-size-xs)', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginTop: 4 }}>
                Days Required
              </div>
            </div>
          </div>
          {forecast.existing?.length > 0 && (
            <div style={{ marginTop: 'var(--space-5)', textAlign: 'left', maxWidth: 400, margin: 'var(--space-6) auto 0' }}>
              <div style={{ fontSize: 'var(--font-size-xs)', color: 'var(--text-muted)', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Existing Sales Data
              </div>
              {forecast.existing.map((e, i) => (
                <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid var(--border-color)', fontSize: 'var(--font-size-sm)' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>{e.date}</span>
                  <span style={{ fontWeight: 600 }}>{e.quantity} units</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Forecast results */}
      {!forecastLoading && forecast && !forecast.insufficient && (
        <>
          {/* Summary cards */}
          <div className="stats-grid" style={{ marginBottom: 'var(--space-5)' }}>
            <div className="stat-card">
              <div className="stat-icon blue"><BarChart2 size={20} /></div>
              <div className="stat-content">
                <div className="stat-value">{forecast.summary.dataPoints}</div>
                <div className="stat-label">Historical Data Days</div>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon" style={{ background: 'var(--color-success-light)', color: 'var(--color-success)', width: 44, height: 44, borderRadius: 'var(--border-radius-md)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <TrendIcon trend={forecast.summary.trend} />
              </div>
              <div className="stat-content">
                <div className="stat-value" style={{ color: trendColor(forecast.summary.trend), textTransform: 'capitalize' }}>
                  {forecast.summary.trend}
                </div>
                <div className="stat-label">Demand Trend</div>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon cyan"><TrendingUp size={20} /></div>
              <div className="stat-content">
                <div className="stat-value">{forecast.summary.avgDailyPredicted}</div>
                <div className="stat-label">Avg Daily Forecast (units)</div>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon blue"><TrendingUp size={20} /></div>
              <div className="stat-content">
                <div className="stat-value">{forecast.summary.totalPredicted30Days}</div>
                <div className="stat-label">Total Forecast ({periods} days)</div>
              </div>
            </div>
          </div>

          {/* Chart */}
          <div className="chart-card" style={{ marginBottom: 'var(--space-5)' }}>
            <div className="chart-card-header">
              <div>
                <div className="chart-card-title">
                  Sales Forecast — {forecast.medicine.name}
                </div>
                <div className="chart-card-subtitle">
                  {forecast.historical.length} days of history · {forecast.predictions.length} days predicted · 80% confidence band
                </div>
              </div>
              <span className="badge badge-primary">AI Forecast</span>
            </div>
            <div style={{ position: 'relative', height: 320 }}>
              {chartData && <Line data={chartData} options={chartOptions} />}
            </div>
          </div>

          {/* Daily table */}
          <div className="table-container">
            <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
              <span style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: 'var(--font-size-md)' }}>
                Daily Forecast — Next {periods} Days
              </span>
              <span style={{ fontSize: 'var(--font-size-xs)', color: 'var(--text-muted)' }}>
                Model trained on data up to {forecast.summary.trainedOn}
              </span>
            </div>
            <div className="table-scroll-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Date</th>
                    <th>Predicted Units</th>
                    <th>Lower Bound</th>
                    <th>Upper Bound</th>
                    <th>Confidence Range</th>
                  </tr>
                </thead>
                <tbody>
                  {forecast.predictions.map((p, i) => (
                    <tr key={p.date}>
                      <td style={{ color: 'var(--text-muted)', fontSize: 'var(--font-size-xs)' }}>{i + 1}</td>
                      <td style={{ fontWeight: 500 }}>{p.date}</td>
                      <td>
                        <span style={{ fontWeight: 700, color: 'var(--color-primary)', fontSize: 'var(--font-size-md)' }}>
                          {p.predicted}
                        </span>
                      </td>
                      <td style={{ color: 'var(--text-muted)' }}>{p.lower}</td>
                      <td style={{ color: 'var(--text-muted)' }}>{p.upper}</td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <div style={{ height: 6, flex: 1, maxWidth: 80, background: 'var(--bg-tertiary)', borderRadius: 4, overflow: 'hidden' }}>
                            <div style={{
                              height: '100%',
                              width: `${Math.min(100, (p.predicted / (p.upper || 1)) * 100)}%`,
                              background: 'var(--color-primary)',
                              borderRadius: 4,
                            }} />
                          </div>
                          <span style={{ fontSize: 'var(--font-size-xs)', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
                            ±{(p.upper - p.lower).toFixed(1)}
                          </span>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div style={{ padding: '10px 20px', borderTop: '1px solid var(--border-color)', fontSize: 'var(--font-size-xs)', color: 'var(--text-muted)' }}>
              Forecasts are estimates. Actual sales may vary based on stock availability, demand, and external factors.
            </div>
          </div>
        </>
      )}

      {/* Empty state */}
      {!forecastLoading && !forecast && !serviceOffline && (
        <div className="card" style={{ textAlign: 'center', padding: 64 }}>
          <div style={{ width: 64, height: 64, borderRadius: '50%', background: 'var(--color-primary-50)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto var(--space-5)' }}>
            <TrendingUp size={28} style={{ color: 'var(--color-primary)' }} />
          </div>
          <h3 style={{ color: 'var(--text-primary)', marginBottom: 'var(--space-2)' }}>
            Select a Medicine to Forecast
          </h3>
          <p style={{ color: 'var(--text-secondary)', maxWidth: 380, margin: '0 auto', lineHeight: 1.6, fontSize: 'var(--font-size-sm)' }}>
            Choose a medicine from the dropdown above to see its historical sales and predicted demand for the next {periods} days.
          </p>
        </div>
      )}

    </div>
  )
}
