const mongoose = require('mongoose')
const Counter = require('./Counter')

const saleItemSchema = new mongoose.Schema({
  medicine: { type: mongoose.Schema.Types.ObjectId, ref: 'Medicine', required: true },
  quantity: { type: Number, required: true, min: 1 },
  sellingPrice: { type: Number, required: true, min: 0 },
}, { _id: false })

const saleSchema = new mongoose.Schema({
  invoiceNumber: { type: String, unique: true },
  customer: {
    name: { type: String, default: 'Walk-in Customer' },
    phone: { type: String },
    email: { type: String },
  },
  medicines: [saleItemSchema],
  totalAmount: { type: Number, required: true },
  paymentStatus: { type: String, enum: ['Paid', 'Pending', 'Partial'], default: 'Paid' },
  date: { type: Date, default: Date.now },
  isForecastData: { type: Boolean, default: false }, // hides from Sales page
}, { timestamps: true })

// Auto-generate invoice number
saleSchema.pre('save', async function(next) {
  if (!this.invoiceNumber) {
    const counter = await Counter.findByIdAndUpdate(
      { _id: 'invoiceNumber' },
      { $inc: { seq: 1 } },
      { new: true, upsert: true }
    )
    this.invoiceNumber = `INV-${String(counter.seq).padStart(6, '0')}`
  }
  next()
})

module.exports = mongoose.model('Sale', saleSchema)
