const Medicine = require('../models/Medicine')
const { checkAndGenerateAlerts } = require('../services/inventoryService')

exports.getAll = async (req, res) => {
  try {
    const { page = 1, limit = 10, search, category, status } = req.query
    const query = {}

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { genericName: { $regex: search, $options: 'i' } },
        { manufacturer: { $regex: search, $options: 'i' } },
        { batchNumber: { $regex: search, $options: 'i' } },
      ]
    }
    if (category) query.category = category

    const skip = (parseInt(page) - 1) * parseInt(limit)
    let medicines = await Medicine.find(query).populate('supplier', 'name companyName').sort({ createdAt: -1 }).skip(skip).limit(parseInt(limit))
    const total = await Medicine.countDocuments(query)

    // Client-side status filter (computed field)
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

    res.json({ medicines, total, page: parseInt(page), limit: parseInt(limit) })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}

exports.getById = async (req, res) => {
  try {
    const med = await Medicine.findById(req.params.id).populate('supplier', 'name companyName email phone')
    if (!med) return res.status(404).json({ message: 'Medicine not found' })
    res.json(med)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}

exports.create = async (req, res) => {
  try {
    const medicine = await Medicine.create(req.body)
    await checkAndGenerateAlerts()
    res.status(201).json(medicine)
  } catch (err) {
    res.status(400).json({ message: err.message })
  }
}

exports.update = async (req, res) => {
  try {
    const medicine = await Medicine.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true }).populate('supplier', 'name companyName')
    if (!medicine) return res.status(404).json({ message: 'Medicine not found' })
    await checkAndGenerateAlerts()
    res.json(medicine)
  } catch (err) {
    res.status(400).json({ message: err.message })
  }
}

exports.remove = async (req, res) => {
  try {
    const medicine = await Medicine.findByIdAndDelete(req.params.id)
    if (!medicine) return res.status(404).json({ message: 'Medicine not found' })
    res.json({ message: 'Medicine deleted' })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}

exports.updateStock = async (req, res) => {
  try {
    const { quantity } = req.body
    if (quantity === undefined || quantity < 0) return res.status(400).json({ message: 'Valid quantity required' })
    const medicine = await Medicine.findByIdAndUpdate(req.params.id, { quantity }, { new: true })
    if (!medicine) return res.status(404).json({ message: 'Medicine not found' })
    await checkAndGenerateAlerts()
    res.json(medicine)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}
