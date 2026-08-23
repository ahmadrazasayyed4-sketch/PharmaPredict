const express = require('express')
const router = express.Router()
const { getAll, getById, create, update, remove, updateStock } = require('../controllers/medicineController')
const { protect } = require('../middleware/auth')

router.use(protect)
router.get('/', getAll)
router.get('/:id', getById)
router.post('/', create)
router.put('/:id', update)
router.delete('/:id', remove)
router.patch('/:id/stock', updateStock)

module.exports = router
