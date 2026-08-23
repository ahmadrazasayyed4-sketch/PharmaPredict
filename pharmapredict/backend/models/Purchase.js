const mongoose = require('mongoose')

const purchaseItemSchema = new mongoose.Schema({
  medicine: { type: mongoose.Schema.Types.ObjectId, ref: 'Medicine', required: true },
  quantity: { type: Number, required: true, min: 1 },
  purchasePrice: { type: Number, required: true, min: 0 },
  batchNumber: { type: String },
  expiryDate: { type: Date },
}, { _id: false })

const purchaseSchema = new mongoose.Schema({
  supplier: { type: mongoose.Schema.Types.ObjectId, ref: 'Supplier', required: true },
  medicines: [purchaseItemSchema],
  totalAmount: { type: Number, required: true },
  purchaseDate: { type: Date, default: Date.now },
  paymentStatus: { type: String, enum: ['Paid', 'Pending', 'Partial'], default: 'Paid' },
}, { timestamps: true })

module.exports = mongoose.model('Purchase', purchaseSchema)
