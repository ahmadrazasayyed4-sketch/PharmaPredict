const express = require('express')
const router = express.Router()
const {
  getSalesReport, getInventoryReport, getExpiryReport,
  getPurchasesReport, getSuppliersReport, getLowStockReport
} = require('../controllers/reportController')
const { protect } = require('../middleware/auth')

router.use(protect)
router.get('/sales', getSalesReport)
router.get('/inventory', getInventoryReport)
router.get('/expiry', getExpiryReport)
router.get('/purchases', getPurchasesReport)
router.get('/suppliers', getSuppliersReport)
router.get('/low-stock', getLowStockReport)

module.exports = router
