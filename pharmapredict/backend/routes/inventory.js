const express = require('express')
const router = express.Router()
const Medicine = require('../models/Medicine')
const { protect } = require('../middleware/auth')

router.use(protect)

router.get('/', async (req, res) => {
  try {
    const { page = 1, limit = 10, search, status } = req.query
    const query = {}
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { batchNumber: { $regex: search, $options: 'i' } },
      ]
    }

    const skip = (parseInt(page) - 1) * parseInt(limit)
    let medicines = await Medicine.find(query)
      .populate('supplier', 'name companyName')
      .sort({ updatedAt: -1 })
      .skip(skip)
      .limit(parseInt(limit))

    const total = await Medicine.countDocuments(query)

    if (status) {
      const today = new Date()
      medicines = medicines.filter(med => {
        const expiry = new Date(med.expiryDate)
        const daysLeft = Math.ceil((expiry - today) / (1000 * 60 * 60 * 24))
        const s = med.quantity === 0 ? 'Out of Stock'
          : daysLeft <= 0 ? 'Expired'
          : daysLeft <= 90 ? 'Expiring Soon'
          : med.quantity <= med.minimumStock ? 'Low Stock'
          : 'In Stock'
        return s === status
      })
    }

    res.json({ medicines, total })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

module.exports = router
