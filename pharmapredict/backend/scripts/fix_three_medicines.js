require('dotenv').config()
const mongoose = require('mongoose')
const Sale = require('../models/Sale')
const Counter = require('../models/Counter')
const Medicine = require('../models/Medicine')

mongoose.connect(process.env.MONGO_URI).then(async () => {
  const targets = ['Glimepiride 2mg', 'Rabeprazole 20mg', 'Diclofenac 50mg']
  const meds = await Medicine.find({ name: { $in: targets } }, '_id name')

  for (const med of meds) {
    // Delete ALL sales for this medicine (old conflicting data)
    const del = await Sale.deleteMany({ 'medicines.medicine': med._id })
    console.log(`Deleted ${del.deletedCount} sales for ${med.name}`)
  }

  // Re-add 60 days of clean stable data
  const profiles = {
    'Glimepiride 2mg':  [4, 6, 7, 7, 6, 5, 4],
    'Rabeprazole 20mg': [4, 6, 8, 7, 6, 5, 4],
    'Diclofenac 50mg':  [5, 7, 8, 8, 7, 6, 5],
  }

  const today = new Date('2026-10-31')
  const salesDocs = []

  for (const med of meds) {
    const profile = profiles[med.name]
    for (let i = 90; i >= 31; i--) {
      const date = new Date(today)
      date.setDate(today.getDate() - i)
      const dow = date.getDay()
      const qty = profile[dow] + Math.floor(Math.random() * 2)
      salesDocs.push({
        customer: { name: 'Walk-in Customer' },
        medicines: [{ medicine: med._id, quantity: qty, sellingPrice: 60 }],
        totalAmount: qty * 60,
        paymentStatus: 'Paid',
        date,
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
    ...s,
    invoiceNumber: 'INV-X' + String(startSeq + i).padStart(6, '0'),
  }))

  await Sale.insertMany(withInvoices)
  console.log(`✅ Re-added ${withInvoices.length} clean sales for 3 medicines`)
  process.exit(0)
}).catch(err => { console.error(err); process.exit(1) })
