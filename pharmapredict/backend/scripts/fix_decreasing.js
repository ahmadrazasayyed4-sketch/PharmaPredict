require('dotenv').config()
const mongoose = require('mongoose')
const Sale = require('../models/Sale')
const Counter = require('../models/Counter')
const Medicine = require('../models/Medicine')

mongoose.connect(process.env.MONGO_URI).then(async () => {
  const targets = ['Cetirizine 10mg', 'Omeprazole 20mg', 'Pantoprazole 40mg']
  const meds = await Medicine.find({ name: { $in: targets } }, '_id name')

  for (const med of meds) {
    const del = await Sale.deleteMany({ 'medicines.medicine': med._id })
    console.log(`Cleared ${del.deletedCount} sales for ${med.name}`)
  }

  const profiles = {
    'Cetirizine 10mg':   { base: [4,6,7,7,6,5,4],  weeklyGrowth: 0 },
    'Omeprazole 20mg':   { base: [4,6,7,7,6,5,4],  weeklyGrowth: 0.7 },
    'Pantoprazole 40mg': { base: [4,6,7,7,6,5,4],  weeklyGrowth: 0.6 },
  }

  const today = new Date('2026-10-31')
  const salesDocs = []

  for (const med of meds) {
    const p = profiles[med.name]
    for (let i = 90; i >= 31; i--) {
      const date = new Date(today)
      date.setDate(today.getDate() - i)
      const dow = date.getDay()
      const weekNum = Math.floor((90 - i) / 7)
      const qty = Math.max(1, Math.round(p.base[dow] + (p.weeklyGrowth * weekNum) + Math.random()))
      salesDocs.push({
        customer: { name: 'Walk-in Customer' },
        medicines: [{ medicine: med._id, quantity: qty, sellingPrice: 60 }],
        totalAmount: qty * 60,
        paymentStatus: 'Paid',
        date,
        isForecastData: true
      })
    }
  }

  const counter = await Counter.findByIdAndUpdate(
    { _id: 'invoiceNumber' },
    { $inc: { seq: salesDocs.length } },
    { new: true, upsert: true }
  )
  const startSeq = counter.seq - salesDocs.length + 1
  const withInvoices = salesDocs.map((s, i) => ({
    ...s, invoiceNumber: 'INV-S' + String(startSeq + i).padStart(6, '0')
  }))

  await Sale.insertMany(withInvoices)
  console.log(`✅ Re-seeded ${withInvoices.length} sales for 3 medicines`)
  process.exit(0)
}).catch(err => { console.error(err); process.exit(1) })
