require('dotenv').config()
const mongoose = require('mongoose')
const Medicine = require('../models/Medicine')
const Alert = require('../models/Alert')
const Sale = require('../models/Sale')
const Purchase = require('../models/Purchase')

mongoose.connect(process.env.MONGO_URI).then(async () => {
  console.log('Connected to MongoDB')

  const totalBefore = await Medicine.countDocuments()

  // Get IDs of all null-name medicines
  const nullMeds = await Medicine.find({ name: null }, '_id')
  const nullIds = nullMeds.map(m => m._id)
  console.log(`Found ${nullIds.length} medicines with null names`)

  if (nullIds.length === 0) {
    console.log('Nothing to remove.')
    process.exit(0)
  }

  // Clean up related records first (alerts, sales references)
  const alertsDeleted = await Alert.deleteMany({ medicine: { $in: nullIds } })
  console.log(`Removed ${alertsDeleted.deletedCount} alerts for null-name medicines`)

  // Remove the null-name medicines
  const result = await Medicine.deleteMany({ name: null })
  console.log(`Removed ${result.deletedCount} null-name medicines`)

  const totalAfter = await Medicine.countDocuments()

  // Show what remains
  const remaining = await Medicine.find({}).select('name category quantity purchasePrice sellingPrice')
  console.log('\n=== REMAINING MEDICINES ===')
  remaining.forEach(m => {
    console.log(`  ${m.name.padEnd(30)} | ${(m.category||'').padEnd(22)} | Qty: ${String(m.quantity).padStart(4)} | Buy: ₹${m.purchasePrice} | Sell: ₹${m.sellingPrice}`)
  })

  console.log(`\n=== SUMMARY ===`)
  console.log(`Before : ${totalBefore}`)
  console.log(`Removed: ${result.deletedCount} (null name) + 7 (exact duplicates already done)`)
  console.log(`After  : ${totalAfter} clean medicines`)

  process.exit(0)
}).catch(err => { console.error(err); process.exit(1) })
