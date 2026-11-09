const express  = require('express')
const path     = require('path')
const router   = express.Router()
const { getAll, getById, create, update, remove, updateStock } = require('../controllers/medicineController')
const { protect } = require('../middleware/auth')
const upload   = require('../middleware/upload')
const Medicine = require('../models/Medicine')

router.use(protect)
router.get('/',          getAll)
router.get('/:id',       getById)
router.post('/',         create)
router.put('/:id',       update)
router.delete('/:id',    remove)
router.patch('/:id/stock', updateStock)

// POST /api/medicines/:id/image — upload medicine image
router.post('/:id/image', upload.single('image'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'No image file provided' })
    const imageUrl = `/uploads/medicines/${req.file.filename}`
    const medicine = await Medicine.findByIdAndUpdate(req.params.id, { imageUrl }, { new: true })
    if (!medicine) return res.status(404).json({ message: 'Medicine not found' })
    res.json({ imageUrl, medicine })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

module.exports = router
