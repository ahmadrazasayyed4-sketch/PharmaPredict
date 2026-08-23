const Supplier = require('../models/Supplier')

exports.getAll = async (req, res) => {
  try {
    const { page = 1, limit = 10, search } = req.query
    const query = {}
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { companyName: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
      ]
    }
    const skip = (parseInt(page) - 1) * parseInt(limit)
    const suppliers = await Supplier.find(query).sort({ createdAt: -1 }).skip(skip).limit(parseInt(limit))
    const total = await Supplier.countDocuments(query)
    res.json({ suppliers, total })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}

exports.getById = async (req, res) => {
  try {
    const supplier = await Supplier.findById(req.params.id)
    if (!supplier) return res.status(404).json({ message: 'Supplier not found' })
    res.json(supplier)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}

exports.create = async (req, res) => {
  try {
    const supplier = await Supplier.create(req.body)
    res.status(201).json(supplier)
  } catch (err) {
    res.status(400).json({ message: err.message })
  }
}

exports.update = async (req, res) => {
  try {
    const supplier = await Supplier.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true })
    if (!supplier) return res.status(404).json({ message: 'Supplier not found' })
    res.json(supplier)
  } catch (err) {
    res.status(400).json({ message: err.message })
  }
}

exports.remove = async (req, res) => {
  try {
    const supplier = await Supplier.findByIdAndDelete(req.params.id)
    if (!supplier) return res.status(404).json({ message: 'Supplier not found' })
    res.json({ message: 'Supplier deleted' })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}
