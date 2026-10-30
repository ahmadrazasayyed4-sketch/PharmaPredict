require('dotenv').config()
const mongoose = require('mongoose')
const Sale = require('../models/Sale')

mongoose.connect(process.env.MONGO_URI).then(async () => {
  console.log('Connected to MongoDB')

  const total = await Sale.countDocuments()
  console.log(`Total sales before: ${total}`)

  // Get the 50 most recent sales IDs to keep
  const keep = await Sale.find({}).sort({ date: -1 }).limit(50).select('_id')
  const keepIds = keep.map(s => s._id)

  // Delete everything except those 50
  const result = await Sale.deleteMany({ _id: { $nin: keepIds } })
  console.log(`Deleted: ${result.deletedCount} sales`)

  const remaining = await Sale.countDocuments()
  console.log(`Total sales after: ${remaining}`)

  // Show the 50 remaining
  const sales = await Sale.find({}).sort({ date: -1 }).select('invoiceNumber customer.name totalAmount date')
  console.log('\nRemaining 50 sales:')
  sales.forEach((s, i) => {
    console.log(`  ${String(i+1).padStart(2)}. ${s.invoiceNumber} | ${(s.customer?.name||'—').padEnd(22)} | ₹${s.totalAmount} | ${new Date(s.date).toLocaleDateString()}`)
  })

  process.exit(0)
}).catch(err => { console.error(err); process.exit(1) })
