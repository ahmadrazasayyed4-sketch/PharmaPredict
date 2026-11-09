const Customer = require('../models/Customer')
const AuditLog = require('../models/AuditLog')

exports.getAll = async (req, res) => {
  try {
    const { page = 1, limit = 20, search } = req.query
    const query = {}
    if (search) query.$or = [
      { name:  { $regex: search, $options: 'i' } },
      { phone: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
    ]
    const skip      = (parseInt(page) - 1) * parseInt(limit)
    const customers = await Customer.find(query).sort({ createdAt: -1 }).skip(skip).limit(parseInt(limit))
    const total     = await Customer.countDocuments(query)
    res.json({ customers, total })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}

exports.getById = async (req, res) => {
  try {
    const customer = await Customer.findById(req.params.id)
    if (!customer) return res.status(404).json({ message: 'Customer not found' })
    res.json(customer)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}

exports.create = async (req, res) => {
  try {
    const { name, phone, email, address } = req.body
    if (!name) return res.status(400).json({ message: 'Customer name is required' })
    const customer = await Customer.create({ name, phone, email, address })
    await AuditLog.create({ userId: req.user._id, action: 'CREATE', entity: 'Customer', entityId: customer._id })
    res.status(201).json(customer)
  } catch (err) {
    res.status(400).json({ message: err.message })
  }
}

exports.update = async (req, res) => {
  try {
    const customer = await Customer.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true })
    if (!customer) return res.status(404).json({ message: 'Customer not found' })
    await AuditLog.create({ userId: req.user._id, action: 'UPDATE', entity: 'Customer', entityId: customer._id })
    res.json(customer)
  } catch (err) {
    res.status(400).json({ message: err.message })
  }
}

exports.remove = async (req, res) => {
  try {
    const customer = await Customer.findByIdAndDelete(req.params.id)
    if (!customer) return res.status(404).json({ message: 'Customer not found' })
    await AuditLog.create({ userId: req.user._id, action: 'DELETE', entity: 'Customer', entityId: customer._id })
    res.json({ message: 'Customer deleted' })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}
