require('dotenv').config()
const express = require('express')
const cors = require('cors')
const helmet = require('helmet')
const morgan = require('morgan')
const connectDB = require('./config/database')

const app = express()

// Connect to MongoDB
connectDB()

// Middleware
app.use(helmet())
app.use(cors({
  origin: [
    'http://localhost:3000',
    'http://localhost:3001',
    'http://localhost:3002',
    'http://localhost:3003',
    'http://localhost:5173',
    'http://localhost:5174',
    process.env.CLIENT_URL,
  ].filter(Boolean),
  credentials: true
}))
app.use(express.json({ limit: '10mb' }))
app.use(morgan('dev'))

// Routes
app.use('/api/auth', require('./routes/auth'))
app.use('/api/medicines', require('./routes/medicines'))
app.use('/api/suppliers', require('./routes/suppliers'))
app.use('/api/sales', require('./routes/sales'))
app.use('/api/purchases', require('./routes/purchases'))
app.use('/api/inventory', require('./routes/inventory'))
app.use('/api/alerts', require('./routes/alerts'))
app.use('/api/dashboard', require('./routes/dashboard'))
app.use('/api/reports', require('./routes/reports'))

// Health check
app.get('/api/health', (req, res) => res.json({ status: 'ok', message: 'PharmaPredict API running' }))

// Error handler
app.use((err, req, res, next) => {
  console.error(err.stack)
  res.status(err.status || 500).json({ message: err.message || 'Internal server error' })
})

// 404
app.use((req, res) => res.status(404).json({ message: 'Route not found' }))

const PORT = process.env.PORT || 5000
app.listen(PORT, () => console.log(`🚀 PharmaPredict API running on port ${PORT}`))
