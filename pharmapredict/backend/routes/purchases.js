const express = require('express')
const router = express.Router()
const { getAll, getById, create } = require('../controllers/purchaseController')
const { protect } = require('../middleware/auth')

router.use(protect)
router.get('/', getAll)
router.get('/:id', getById)
router.post('/', create)

module.exports = router
