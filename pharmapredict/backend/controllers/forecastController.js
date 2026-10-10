const axios = require('axios')

const FORECAST_URL = process.env.FORECAST_SERVICE_URL || 'http://localhost:5001'

// Proxy helper — forwards to Python service and returns its response
const proxy = async (res, path) => {
  try {
    const response = await axios.get(`${FORECAST_URL}${path}`, { timeout: 60000 })
    return res.json(response.data)
  } catch (err) {
    if (err.code === 'ECONNREFUSED' || err.code === 'ECONNRESET' || err.code === 'ETIMEDOUT') {
      return res.status(503).json({
        message: 'Forecast service is not running. Start it with: cd python_forecast && python app.py',
        offline: true
      })
    }
    const status = err.response?.status || 500
    const data = err.response?.data || { message: err.message }
    return res.status(status).json(data)
  }
}

// GET /api/forecast/medicines
// Returns medicines that have sales history (for the dropdown)
exports.getMedicines = async (req, res) => {
  await proxy(res, '/medicines')
}

// GET /api/forecast/predict/:medicineId?periods=30
// Returns historical sales + Prophet forecast for one medicine
exports.predict = async (req, res) => {
  const { medicineId } = req.params
  const periods = req.query.periods || 30
  await proxy(res, `/predict/${medicineId}?periods=${periods}`)
}

// GET /api/forecast/health
exports.health = async (req, res) => {
  await proxy(res, '/health')
}
