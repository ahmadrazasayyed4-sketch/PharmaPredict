const express = require('express')
const router = express.Router()
const { getAll, update, remove } = require('../controllers/alertController')
const { protect } = require('../middleware/auth')

router.use(protect)
router.get('/', getAll)
router.put('/:id', update)
router.delete('/:id', remove)

module.exports = router
