const express = require('express')
const router = express.Router()
const { getMedicines, predict, health } = require('../controllers/forecastController')
const { protect } = require('../middleware/auth')

// All forecast routes require a valid JWT
router.use(protect)

router.get('/health', health)
router.get('/medicines', getMedicines)
router.get('/predict/:medicineId', predict)

module.exports = router
