require('dotenv').config()
const mongoose = require('mongoose')
const Medicine = require('../models/Medicine')

mongoose.connect(process.env.MONGO_URI).then(async () => {
  const today = new Date('2026-10-31')

  const medicines = await Medicine.find({}).sort({ expiryDate: 1 })

  const results = []
  for (const med of medicines) {
    const expiry = new Date(med.expiryDate)
    const daysLeft = Math.ceil((expiry - today) / (1000 * 60 * 60 * 24))
    if (daysLeft > 0) {
      results.push({
        name: med.name,
        category: med.category,
        expiry: expiry.toDateString(),
        daysLeft,
        qty: med.quantity
      })
    }
  }

  // Sort by days left ascending
  results.sort((a, b) => a.daysLeft - b.daysLeft)

  console.log(`\nDate: 31-Oct-2026 | Total active medicines: ${results.length}\n`)
  console.log('── Expiring within 90 days ──────────────────────────────────────')
  const soon90 = results.filter(r => r.daysLeft <= 90)
  if (soon90.length === 0) console.log('  None')
  soon90.forEach(m => console.log(`  🔴 ${m.name.padEnd(30)} | Expiry: ${m.expiry.padEnd(20)} | ${m.daysLeft} days left | Qty: ${m.qty}`))

  console.log('\n── Expiring within 91–180 days ─────────────────────────────────')
  const soon180 = results.filter(r => r.daysLeft > 90 && r.daysLeft <= 180)
  if (soon180.length === 0) console.log('  None')
  soon180.forEach(m => console.log(`  🟠 ${m.name.padEnd(30)} | Expiry: ${m.expiry.padEnd(20)} | ${m.daysLeft} days left | Qty: ${m.qty}`))

  console.log('\n── Expiring within 181–365 days ────────────────────────────────')
  const soon365 = results.filter(r => r.daysLeft > 180 && r.daysLeft <= 365)
  if (soon365.length === 0) console.log('  None')
  soon365.forEach(m => console.log(`  🟡 ${m.name.padEnd(30)} | Expiry: ${m.expiry.padEnd(20)} | ${m.daysLeft} days left | Qty: ${m.qty}`))

  console.log('\n── Safe (more than 1 year) ─────────────────────────────────────')
  const safe = results.filter(r => r.daysLeft > 365)
  safe.forEach(m => console.log(`  ✅ ${m.name.padEnd(30)} | Expiry: ${m.expiry.padEnd(20)} | ${m.daysLeft} days left | Qty: ${m.qty}`))

  process.exit(0)
}).catch(err => { console.error(err); process.exit(1) })
