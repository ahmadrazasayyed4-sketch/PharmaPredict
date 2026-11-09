/**
 * Express app factory — exported for testing (supertest) and imported by server.js.
 * Does NOT call app.listen() so tests can use it without binding a port.
 */
require('dotenv').config()
const express      = require('express')
const cors         = require('cors')
const helmet       = require('helmet')
const mongoSanitize= require('express-mongo-sanitize')
const cookieParser = require('cookie-parser')
const rateLimit    = require('express-rate-limit')
const path         = require('path')

const app = express()

app.use(helmet({ contentSecurityPolicy: false }))
app.use(cors({ origin: true, credentials: true }))
app.use(express.json({ limit: '10mb' }))
app.use(cookieParser())
app.use(mongoSanitize())

// Relaxed rate limit for tests
const authLimiter = rateLimit({ windowMs: 15*60*1000, max: 100, skipSuccessfulRequests: true })

app.use('/api/auth',      require('./routes/auth')(authLimiter))
app.use('/api/medicines', require('./routes/medicines'))
app.use('/api/suppliers', require('./routes/suppliers'))
app.use('/api/sales',     require('./routes/sales'))
app.use('/api/purchases', require('./routes/purchases'))
app.use('/api/inventory', require('./routes/inventory'))
app.use('/api/alerts',    require('./routes/alerts'))
app.use('/api/dashboard', require('./routes/dashboard'))
app.use('/api/reports',   require('./routes/reports'))
app.use('/api/forecast',  require('./routes/forecast'))
app.use('/api/users',     require('./routes/users'))
app.use('/api/customers', require('./routes/customers'))

app.use('/uploads', express.static(path.join(__dirname, 'uploads')))
app.get('/api/health', (req, res) => res.json({ status: 'ok' }))

app.use((err, req, res, next) => {
  res.status(err.status || 500).json({ message: err.message || 'Internal server error' })
})
app.use((req, res) => res.status(404).json({ message: 'Route not found' }))

module.exports = app
