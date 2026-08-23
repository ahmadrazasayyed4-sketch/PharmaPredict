const Alert = require('../models/Alert')

exports.getAll = async (req, res) => {
  try {
    const { page = 1, limit = 20, type, status } = req.query
    const query = {}
    if (type) query.type = type
    if (status) query.status = status

    const skip = (parseInt(page) - 1) * parseInt(limit)
    const alerts = await Alert.find(query)
      .populate('medicine', 'name genericName batchNumber quantity minimumStock expiryDate')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit))
    const total = await Alert.countDocuments(query)
    const unreadCount = await Alert.countDocuments({ status: 'unread' })
    res.json({ alerts, total, unreadCount })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}

exports.update = async (req, res) => {
  try {
    const alert = await Alert.findByIdAndUpdate(req.params.id, req.body, { new: true })
    if (!alert) return res.status(404).json({ message: 'Alert not found' })
    res.json(alert)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}

exports.remove = async (req, res) => {
  try {
    const alert = await Alert.findByIdAndDelete(req.params.id)
    if (!alert) return res.status(404).json({ message: 'Alert not found' })
    res.json({ message: 'Alert deleted' })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}
