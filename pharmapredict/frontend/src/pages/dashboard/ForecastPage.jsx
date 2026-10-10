import React, { useState, useEffect } from 'react'
import {
  TrendingUp, TrendingDown, Minus, ChevronDown,
  AlertTriangle, RefreshCw, Info, BarChart2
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
  { label: '7 Days', value: 7 },
  { label: '14 Days', value: 14 },
  { label: '30 Days', value: 30 },
  { label: '60 Days', value: 60 },
  { label: '90 Days', value: 90 },
]

export default function ForecastPage() {
  const toast = useToast()
  const { theme } = useTheme()
  const isDark = theme === 'dark'

  const [medicines, setMedicines] = useState([])
  const [medicinesLoading, setMedicinesLoading] = useState(true)
  const [serviceOffline, setServiceOffline] = useState(false)

  const [selectedId, setSelectedId] = useState('')
  const [selectedName, setSelectedName] = useState('')
  const [periods, setPeriods] = useState(30)

  const [forecast, setForecast] = useState(null)
  const [forecastLoading, setForecastLoading] = useState(false)

  const textColor = isDark ? '#94a3b8' : '#6b7280'
  const gridColor = isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.05)'

  // Load medicine list on mount
  useEffect(() => {
    setMedicinesLoading(true)
    forecastService.getMedicines()
      .then(res => {
        setMedicines(res.data.medicines || [])
        setServiceOffline(false)
      })
      .catch(err => {
        if (err.response?.data?.offline) {
          setServiceOffline(true)
        } else {
          toast.error('Could not load medicines for forecast')
        }
      })
      .finally(() => setMedicinesLoading(false))
  }, [])

  // Run forecast when medicine or period changes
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
        toast.error(err.response?.data?.message || 'Forecast failed')
      }
    } finally {
      setForecastLoading(false)
    }
  }

  const handleMedicineChange = (e) => {
    const id = e.target.value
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

  // ── Build Chart.js data ────────────────────────────────────────────────────
  const buildChartData = () => {
    if (!forecast || forecast.insufficient) return null

    const historical = forecast.historical || []
    const predictions = forecast.predictions || []

    // All labels combined
    const histLabels = historical.map(h => h.date)
    const predLabels = predictions.map(p => p.date)
    const allLabels = [...histLabels, ...predLabels]

    // Actual quantities (null for future dates)
    const actualData = [
      ...historical.map(h => h.quantity),
      ...predLabels.map(() => null)
    ]

    // Predicted (null for historical, then forecast values)
    // We start the predicted line at the last actual point for continuity
    const lastActual = historical.length > 0 ? historical[historical.length - 1].quantity : null
    const predictedData = [
      ...histLabels.map(() => null),
      lastActual !== null ? lastActual : null,  // bridge point
      ...predictions.slice(1).map(p => p.predicted)
    ]
    // Correct: predicted array same length as allLabels
    const predictedLine = [
      ...histLabels.map((_, i) => i === histLabels.length - 1 ? lastActual : null),
      ...predictions.map(p => p.predicted)
    ]

    // Confidence band (upper)
    const upperData = [
      ...histLabels.map(() => null),
      ...predictions.map(p => p.upper)
    ]
    // Confidence band (lower)
    const lowerData = [
      ...histLabels.map(() => null),
      ...predictions.map(p => p.lower)
    ]

    return {
      labels: allLabels,
      datasets: [
        // Confidence band fill — upper
        {
          label: 'Confidence Upper',
          data: upperData,
          borderColor: 'transparent',
          backgroundColor: isDark ? 'rgba(59,130,246,0.12)' : 'rgba(37,99,235,0.08)',
          fill: '+1',
          pointRadius: 0,
          tension: 0.4,
        },
        // Confidence band fill — lower
        {
          label: 'Confidence Lower',
          data: lowerData,
          borderColor: 'transparent',
          backgroundColor: isDark ? 'rgba(59,130,246,0.12)' : 'rgba(37,99,235,0.08)',
          fill: false,
          pointRadius: 0,
          tension: 0.4,
        },
        // Actual sales
        {
          label: 'Actual Sales (units)',
          data: actualData,
          borderColor: '#2563eb',
          backgroundColor: 'rgba(37,99,235,0.15)',
          fill: false,
          tension: 0.3,
          borderWidth: 2.5,
          pointRadius: 3,
          pointBackgroundColor: '#2563eb',
          spanGaps: false,
        },
        // Predicted sales
        {
          label: 'Predicted Sales (units)',
          data: predictedLine,
          borderColor: '#16a34a',
          backgroundColor: 'rgba(22,163,74,0.1)',
          fill: false,
          tension: 0.4,
          borderWidth: 2.5,
          borderDash: [6, 3],
          pointRadius: 2,
          pointBackgroundColor: '#16a34a',
          spanGaps: true,
        },
      ]
    }
  }

  const chartData = buildChartData()
  const axisOpts = {
    grid: { color: gridColor },
    ticks: { color: textColor, font: { size: 11 } }
  }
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
          filter: (item) => !item.text.includes('Confidence Upper') && !item.text.includes('Confidence Lower')
        }
      },
      tooltip: {
        callbacks: {
          label: (ctx) => {
            if (ctx.dataset.label.includes('Confidence')) return null
            return ` ${ctx.dataset.label}: ${ctx.parsed.y !== null ? ctx.parsed.y.toFixed(1) + ' units' : '—'}`
          }
        },
        filter: (item) => !item.dataset.label.includes('Confidence')
      }
    },
    scales: {
      x: {
        ...axisOpts,
        ticks: {
          ...axisOpts.ticks,
          maxTicksLimit: 12,
          maxRotation: 45,
        }
      },
      y: {
        ...axisOpts,
        beginAtZero: true,
        title: { display: true, text: 'Units Sold', color: textColor, font: { size: 11 } }
      }
    }
  }

  // ── Trend icon ─────────────────────────────────────────────────────────────
  const TrendIcon = ({ trend }) => {
    if (trend === 'increasing') return <TrendingUp size={16} style={{ color: 'var(--color-success)' }} />
    if (trend === 'decreasing') return <TrendingDown size={16} style={{ color: 'var(--color-danger)' }} />
    return <Minus size={16} style={{ color: 'var(--color-warning)' }} />
  }

  const trendColor = (trend) => {
    if (trend === 'increasing') return 'var(--color-success)'
    if (trend === 'decreasing') return 'var(--color-danger)'
    return 'var(--color-warning)'
  }

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <div className="animate-fade-in">
      {/* Page header */}
      <div className="page-header">
        <div className="page-header-row">
          <div>
            <h1>AI Sales Forecast</h1>
            <p>Prophet time-series prediction for medicine sales</p>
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

      {/* Offline banner */}
      {serviceOffline && (
        <div className="alert alert-warning" style={{ marginBottom: 'var(--space-5)' }}>
          <AlertTriangle size={16} style={{ flexShrink: 0 }} />
          <div>
            <strong>Forecast service is offline.</strong> Start it by running:{' '}
            <code style={{ fontSize: 'var(--font-size-xs)', background: 'rgba(0,0,0,0.08)', padding: '2px 6px', borderRadius: 4 }}>
              cd pharmapredict/python_forecast &amp;&amp; python app.py
            </code>
          </div>
        </div>
      )}

      {/* Controls */}
      <div className="card" style={{ marginBottom: 'var(--space-5)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-4)', flexWrap: 'wrap' }}>
          {/* Medicine selector */}
          <div style={{ flex: '1 1 280px' }}>
            <label className="form-label" style={{ marginBottom: 6, display: 'block' }}>Select Medicine</label>
            <div style={{ position: 'relative' }}>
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
              <ChevronDown size={14} style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none', color: 'var(--text-muted)' }} />
            </div>
          </div>

          {/* Period selector */}
          <div style={{ flex: '0 0 160px' }}>
            <label className="form-label" style={{ marginBottom: 6, display: 'block' }}>Forecast Period</label>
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

          {/* Info hint */}
          <div style={{ flex: '1 1 200px', display: 'flex', alignItems: 'center', gap: 8, color: 'var(--text-muted)', fontSize: 'var(--font-size-xs)', marginTop: 20 }}>
            <Info size={14} style={{ flexShrink: 0 }} />
            Powered by Facebook Prophet. Requires ≥ 10 days of actual sales data per medicine.
          </div>
        </div>
      </div>

      {/* Loading */}
      {forecastLoading && (
        <div className="card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 60, gap: 'var(--space-4)' }}>
          <LoadingSpinner />
          <p style={{ color: 'var(--text-muted)', fontSize: 'var(--font-size-sm)' }}>
            Training Prophet model for <strong>{selectedName}</strong>…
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
          <p style={{ color: 'var(--text-secondary)', maxWidth: 420, margin: '0 auto var(--space-4)', lineHeight: 1.6, fontSize: 'var(--font-size-sm)' }}>
            {forecast.message}
          </p>
          <div style={{ display: 'flex', gap: 'var(--space-6)', justifyContent: 'center', marginTop: 'var(--space-4)' }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: 'var(--font-size-2xl)', fontWeight: 700, color: 'var(--color-warning)' }}>{forecast.dataPoints}</div>
              <div style={{ fontSize: 'var(--font-size-xs)', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Days Available</div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: 'var(--font-size-2xl)', fontWeight: 700, color: 'var(--color-primary)' }}>{forecast.required}</div>
              <div style={{ fontSize: 'var(--font-size-xs)', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Days Required</div>
            </div>
          </div>
          {/* Show existing data points if any */}
          {forecast.existing?.length > 0 && (
            <div style={{ marginTop: 'var(--space-5)', textAlign: 'left', maxWidth: 400, margin: 'var(--space-5) auto 0' }}>
              <div style={{ fontSize: 'var(--font-size-xs)', color: 'var(--text-muted)', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Existing Data</div>
              {forecast.existing.map((e, i) => (
                <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid var(--border-color)', fontSize: 'var(--font-size-sm)' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>{e.date}</span>
                  <span style={{ fontWeight: 600 }}>{e.quantity} units</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Main forecast output */}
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
              <div className="stat-icon green">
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
                <div className="stat-label">Avg Daily Predicted (units)</div>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon purple" style={{ background: 'var(--color-primary-50)', color: 'var(--color-primary)' }}>
                <TrendingUp size={20} />
              </div>
              <div className="stat-content">
                <div className="stat-value">{forecast.summary.totalPredicted30Days}</div>
                <div className="stat-label">Total Predicted ({periods} days)</div>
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
                  {forecast.historical.length} days historical · {forecast.predictions.length} days predicted · 80% confidence interval shown
                </div>
              </div>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <span className="badge badge-primary">Prophet AI</span>
              </div>
            </div>
            <div style={{ position: 'relative', height: 320 }}>
              {chartData && <Line data={chartData} options={chartOptions} />}
            </div>
          </div>

          {/* Daily forecast table */}
          <div className="table-container">
            <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: 'var(--font-size-md)' }}>
                Daily Forecast — Next {periods} Days
              </span>
              <span style={{ fontSize: 'var(--font-size-xs)', color: 'var(--text-muted)' }}>
                Trained on data up to {forecast.summary.trainedOn}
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
                      <td style={{ color: 'var(--text-muted)' }}>{i + 1}</td>
                      <td style={{ fontWeight: 500 }}>{p.date}</td>
                      <td>
                        <span style={{ fontWeight: 700, color: 'var(--color-primary)' }}>{p.predicted}</span>
                      </td>
                      <td style={{ color: 'var(--text-muted)' }}>{p.lower}</td>
                      <td style={{ color: 'var(--text-muted)' }}>{p.upper}</td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                          <div style={{
                            height: 6, flex: 1, maxWidth: 80,
                            background: 'var(--bg-tertiary)', borderRadius: 4, overflow: 'hidden'
                          }}>
                            <div style={{
                              height: '100%',
                              width: `${Math.min(100, ((p.predicted / (p.upper || 1)) * 100))}%`,
                              background: 'var(--color-primary)',
                              borderRadius: 4
                            }} />
                          </div>
                          <span style={{ fontSize: 'var(--font-size-xs)', color: 'var(--text-muted)' }}>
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
              Forecasts are probabilistic estimates. Actual sales may vary based on demand, stock, and market conditions.
            </div>
          </div>
        </>
      )}

      {/* Empty state — nothing selected yet */}
      {!forecastLoading && !forecast && !serviceOffline && (
        <div className="card" style={{ textAlign: 'center', padding: 64 }}>
          <div style={{ width: 64, height: 64, borderRadius: '50%', background: 'var(--color-primary-50)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto var(--space-5)' }}>
            <TrendingUp size={28} style={{ color: 'var(--color-primary)' }} />
          </div>
          <h3 style={{ color: 'var(--text-primary)', marginBottom: 'var(--space-2)' }}>Select a Medicine to Forecast</h3>
          <p style={{ color: 'var(--text-secondary)', maxWidth: 380, margin: '0 auto', lineHeight: 1.6, fontSize: 'var(--font-size-sm)' }}>
            Choose a medicine from the dropdown above to see its historical sales data and AI-powered demand forecast for the next {periods} days.
          </p>
        </div>
      )}
    </div>
  )
}
