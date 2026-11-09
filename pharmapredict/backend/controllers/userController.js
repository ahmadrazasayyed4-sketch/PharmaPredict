const User = require('../models/User')
const AuditLog = require('../models/AuditLog')

// GET /api/users
exports.getAll = async (req, res) => {
  try {
    const { page = 1, limit = 10, search, role } = req.query
    const query = {}
    if (search) query.$or = [
      { name:  { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
    ]
    if (role) query.role = role

    const skip  = (parseInt(page) - 1) * parseInt(limit)
    const users = await User.find(query).sort({ createdAt: -1 }).skip(skip).limit(parseInt(limit))
    const total = await User.countDocuments(query)
    res.json({ users, total })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}

// GET /api/users/:id
exports.getById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id)
    if (!user) return res.status(404).json({ message: 'User not found' })
    res.json(user)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}

// PUT /api/users/:id
exports.update = async (req, res) => {
  try {
    const { name, phone, role } = req.body
    const old = await User.findById(req.params.id)
    if (!old) return res.status(404).json({ message: 'User not found' })

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { name, phone, role },
      { new: true, runValidators: true }
    )
    await AuditLog.create({
      userId: req.user._id, action: 'UPDATE', entity: 'User', entityId: user._id,
      oldValue: { name: old.name, role: old.role }, newValue: { name, role },
    })
    res.json({ user })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}

// DELETE /api/users/:id
exports.remove = async (req, res) => {
  try {
    if (req.params.id === req.user._id.toString())
      return res.status(400).json({ message: 'Cannot delete your own account' })

    const user = await User.findByIdAndDelete(req.params.id)
    if (!user) return res.status(404).json({ message: 'User not found' })

    await AuditLog.create({
      userId: req.user._id, action: 'DELETE', entity: 'User', entityId: user._id,
    })
    res.json({ message: 'User deleted' })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}

// PATCH /api/users/:id/toggle-status
exports.toggleStatus = async (req, res) => {
  try {
    const user = await User.findById(req.params.id)
    if (!user) return res.status(404).json({ message: 'User not found' })
    if (req.params.id === req.user._id.toString())
      return res.status(400).json({ message: 'Cannot deactivate your own account' })

    user.isActive = !user.isActive
    await user.save({ validateBeforeSave: false })

    await AuditLog.create({
      userId: req.user._id, action: user.isActive ? 'ACTIVATE' : 'DEACTIVATE',
      entity: 'User', entityId: user._id,
    })
    res.json({ user, message: `User ${user.isActive ? 'activated' : 'deactivated'}` })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}
