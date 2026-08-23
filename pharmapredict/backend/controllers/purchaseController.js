const Purchase = require('../models/Purchase')
const Medicine = require('../models/Medicine')
const { checkAndGenerateAlerts } = require('../services/inventoryService')

exports.getAll = async (req, res) => {
  try {
    const { page = 1, limit = 10, search } = req.query
    const query = {}
    if (search) {
      // No text field directly, filter by supplier name via populate workaround
    }
    const skip = (parseInt(page) - 1) * parseInt(limit)
    const purchases = await Purchase.find(query)
      .populate('supplier', 'name companyName')
      .populate('medicines.medicine', 'name genericName')
      .sort({ purchaseDate: -1 })
      .skip(skip)
      .limit(parseInt(limit))
    const total = await Purchase.countDocuments(query)
    res.json({ purchases, total })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}

exports.getById = async (req, res) => {
  try {
    const purchase = await Purchase.findById(req.params.id)
      .populate('supplier', 'name companyName email phone')
      .populate('medicines.medicine', 'name genericName')
    if (!purchase) return res.status(404).json({ message: 'Purchase not found' })
    res.json(purchase)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}

exports.create = async (req, res) => {
  try {
    const { supplier, medicines, totalAmount, purchaseDate, paymentStatus } = req.body
    if (!supplier) return res.status(400).json({ message: 'Supplier is required' })
    if (!medicines || !medicines.length) return res.status(400).json({ message: 'At least one medicine is required' })

    const purchase = await Purchase.create({ supplier, medicines, totalAmount, purchaseDate, paymentStatus })

    // Increase stock for each medicine
    for (const item of medicines) {
      await Medicine.findByIdAndUpdate(
        item.medicine,
        {
          $inc: { quantity: item.quantity },
          ...(item.batchNumber && { batchNumber: item.batchNumber }),
          ...(item.expiryDate && { expiryDate: item.expiryDate }),
        }
      )
    }

    await checkAndGenerateAlerts()

    const populated = await Purchase.findById(purchase._id)
      .populate('supplier', 'name companyName')
      .populate('medicines.medicine', 'name genericName')
    res.status(201).json(populated)
  } catch (err) {
    res.status(400).json({ message: err.message })
  }
}
