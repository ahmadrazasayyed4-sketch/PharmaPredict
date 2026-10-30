const Sale = require('../models/Sale')
const { validateSaleItems, deductStock } = require('../services/salesService')
const { checkAndGenerateAlerts } = require('../services/inventoryService')

exports.getAll = async (req, res) => {
  try {
    const { page = 1, limit = 10, search, dateFrom, dateTo } = req.query
    const query = { isForecastData: { $ne: true } }  // never show forecast seeds
    if (search) {
      query.$or = [
        { invoiceNumber: { $regex: search, $options: 'i' } },
        { 'customer.name': { $regex: search, $options: 'i' } },
      ]
    }
    if (dateFrom || dateTo) {
      query.date = {}
      if (dateFrom) query.date.$gte = new Date(dateFrom)
      if (dateTo) query.date.$lte = new Date(dateTo + 'T23:59:59')
    }

    const skip = (parseInt(page) - 1) * parseInt(limit)
    const sales = await Sale.find(query)
      .populate('medicines.medicine', 'name genericName')
      .sort({ date: -1 })
      .skip(skip)
      .limit(parseInt(limit))
    const total = await Sale.countDocuments(query)
    res.json({ sales, total })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}

exports.getById = async (req, res) => {
  try {
    const sale = await Sale.findById(req.params.id).populate('medicines.medicine', 'name genericName')
    if (!sale) return res.status(404).json({ message: 'Sale not found' })
    res.json(sale)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}

exports.create = async (req, res) => {
  try {
    const { medicines, customer, totalAmount, paymentStatus } = req.body
    if (!medicines || !medicines.length) return res.status(400).json({ message: 'At least one medicine is required' })

    const errors = await validateSaleItems(medicines)
    if (errors.length) return res.status(400).json({ message: errors.join('; ') })

    const sale = await Sale.create({ medicines, customer, totalAmount, paymentStatus })
    await deductStock(medicines)
    await checkAndGenerateAlerts()

    const populated = await Sale.findById(sale._id).populate('medicines.medicine', 'name genericName')
    res.status(201).json(populated)
  } catch (err) {
    res.status(400).json({ message: err.message })
  }
}
