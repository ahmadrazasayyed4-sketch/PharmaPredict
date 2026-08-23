const mongoose = require('mongoose')

const alertSchema = new mongoose.Schema({
  type: {
    type: String,
    enum: ['low_stock', 'expiry_soon', 'expired', 'out_of_stock'],
    required: true
  },
  medicine: { type: mongoose.Schema.Types.ObjectId, ref: 'Medicine' },
  message: { type: String, required: true },
  status: { type: String, enum: ['unread', 'read'], default: 'unread' },
}, { timestamps: true })

module.exports = mongoose.model('Alert', alertSchema)
