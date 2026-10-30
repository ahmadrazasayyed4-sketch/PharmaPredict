require('dotenv').config()
const mongoose = require('mongoose')
const Sale = require('../models/Sale')

mongoose.connect(process.env.MONGO_URI).then(async () => {
  console.log('Connected to MongoDB')

  const total = await Sale.countDocuments()
  console.log('Total sales:', total)

  // Delete all forecast seed sales (INV-F and INV-X prefix)
  const del1 = await Sale.deleteMany({ invoiceNumber: /^INV-F/ })
  const del2 = await Sale.deleteMany({ invoiceNumber: /^INV-X/ })
  console.log(`Deleted forecast seeds: ${del1.deletedCount + del2.deletedCount}`)

  // Keep only the 50 most recent real sales
  const keep = await Sale.find({}).sort({ date: -1 }).limit(50).select('_id')
  const keepIds = keep.map(s => s._id)
  const del3 = await Sale.deleteMany({ _id: { $nin: keepIds } })
  console.log(`Deleted extra sales: ${del3.deletedCount}`)

  const remaining = await Sale.countDocuments()
  console.log(`\n✅ Remaining sales: ${remaining}`)

  const sample = await Sale.find({}).sort({ date: -1 }).limit(5).select('invoiceNumber customer.name totalAmount date')
  console.log('\nTop 5 sales:')
  sample.forEach(s => console.log(`  ${s.invoiceNumber} | ${s.customer?.name} | ₹${s.totalAmount} | ${new Date(s.date).toLocaleDateString()}`))

  process.exit(0)
}).catch(err => { console.error(err); process.exit(1) })
