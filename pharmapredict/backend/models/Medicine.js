const mongoose = require('mongoose')

const medicineSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  genericName: { type: String, trim: true },
  category: { type: String, required: true, trim: true },
  manufacturer: { type: String, required: true, trim: true },
  batchNumber: { type: String, required: true, trim: true },
  quantity: { type: Number, required: true, min: 0, default: 0 },
  minimumStock: { type: Number, required: true, min: 0, default: 10 },
  purchasePrice: { type: Number, required: true, min: 0 },
  sellingPrice: { type: Number, required: true, min: 0 },
  manufacturingDate: { type: Date },
  expiryDate: { type: Date, required: true },
  supplier:    { type: mongoose.Schema.Types.ObjectId, ref: 'Supplier' },
  description: { type: String, trim: true },
  imageUrl:    { type: String }, // relative path served under /uploads/medicines/
}, { timestamps: true })

// Indexes for search performance
medicineSchema.index({ name: 'text', genericName: 'text', manufacturer: 'text' })
medicineSchema.index({ category: 1 })
medicineSchema.index({ expiryDate: 1 })
medicineSchema.index({ quantity: 1 })

module.exports = mongoose.model('Medicine', medicineSchema)
