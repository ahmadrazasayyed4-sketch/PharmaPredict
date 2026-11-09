const express = require('express')
const router = express.Router()
const { getAll, getById, update, remove, toggleStatus } = require('../controllers/userController')
const { protect, authorize } = require('../middleware/auth')

router.use(protect)
router.use(authorize('admin'))   // All user management is admin-only

router.get('/',                  getAll)
router.get('/:id',               getById)
router.put('/:id',               update)
router.delete('/:id',            remove)
router.patch('/:id/toggle-status', toggleStatus)

module.exports = router
