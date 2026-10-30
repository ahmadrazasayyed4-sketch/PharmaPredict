require('dotenv').config()
const mongoose = require('mongoose')
const Medicine = require('../models/Medicine')
const Alert = require('../models/Alert')

mongoose.connect(process.env.MONGO_URI).then(async () => {
  console.log('Connected to MongoDB')

  const today = new Date('2026-10-31')
  const in90Days = new Date('2026-10-31')
  in90Days.setDate(in90Days.getDate() + 90)

  const medicines = await Medicine.find({})
  console.log(`\nChecking ${medicines.length} medicines against date: ${today.toDateString()}\n`)

  // Clear old expiry/stock alerts and regenerate
  await Alert.deleteMany({ type: { $in: ['expired', 'expiry_soon', 'out_of_stock', 'low_stock'] } })
  console.log('Cleared old alerts\n')

  const alerts = []
  const expired = []
  const expiringSoon = []
  const outOfStock = []
  const lowStock = []

  for (const med of medicines) {
    const expiry = new Date(med.expiryDate)
    const daysLeft = Math.ceil((expiry - today) / (1000 * 60 * 60 * 24))

    // Expired
    if (daysLeft <= 0) {
      expired.push({ name: med.name, expiry: expiry.toDateString(), daysLeft })
      alerts.push({
        type: 'expired',
        medicine: med._id,
        message: `${med.name} has expired on ${expiry.toLocaleDateString()}.`,
        status: 'unread'
      })
    }
    // Expiring soon (within 90 days)
    else if (daysLeft <= 90) {
      expiringSoon.push({ name: med.name, expiry: expiry.toDateString(), daysLeft })
      alerts.push({
        type: 'expiry_soon',
        medicine: med._id,
        message: `${med.name} expires in ${daysLeft} day(s) on ${expiry.toLocaleDateString()}.`,
        status: 'unread'
      })
    }

    // Out of stock
    if (med.quantity === 0) {
      outOfStock.push({ name: med.name, qty: med.quantity })
      alerts.push({
        type: 'out_of_stock',
        medicine: med._id,
        message: `${med.name} is out of stock.`,
        status: 'unread'
      })
    }
    // Low stock
    else if (med.quantity <= med.minimumStock) {
      lowStock.push({ name: med.name, qty: med.quantity, min: med.minimumStock })
      alerts.push({
        type: 'low_stock',
        medicine: med._id,
        message: `${med.name} is running low. Current: ${med.quantity}, Minimum: ${med.minimumStock}.`,
        status: 'unread'
      })
    }
  }

  if (alerts.length > 0) {
    await Alert.insertMany(alerts)
  }

  // Print results
  console.log(`🔴 EXPIRED (${expired.length} medicines):`)
  expired.forEach(m => console.log(`   ${m.name.padEnd(30)} | Expiry: ${m.expiry} | ${Math.abs(m.daysLeft)} days ago`))

  console.log(`\n🟡 EXPIRING SOON within 90 days (${expiringSoon.length} medicines):`)
  expiringSoon.forEach(m => console.log(`   ${m.name.padEnd(30)} | Expiry: ${m.expiry} | ${m.daysLeft} days left`))

  console.log(`\n⚫ OUT OF STOCK (${outOfStock.length} medicines):`)
  outOfStock.forEach(m => console.log(`   ${m.name.padEnd(30)} | Qty: ${m.qty}`))

  console.log(`\n🟠 LOW STOCK (${lowStock.length} medicines):`)
  lowStock.forEach(m => console.log(`   ${m.name.padEnd(30)} | Qty: ${m.qty} / Min: ${m.min}`))

  console.log(`\n✅ Total alerts generated: ${alerts.length}`)
  process.exit(0)
}).catch(err => { console.error(err); process.exit(1) })
