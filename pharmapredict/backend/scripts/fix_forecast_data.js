require('dotenv').config()
const mongoose = require('mongoose')
const Sale = require('../models/Sale')
const Counter = require('../models/Counter')
const Medicine = require('../models/Medicine')

mongoose.connect(process.env.MONGO_URI).then(async () => {
  console.log('Connected to MongoDB')

  // Get all medicines
  const medicines = await Medicine.find({}, '_id name')
  console.log(`Found ${medicines.length} medicines`)

  // Medicine demand profiles (units/day by day-of-week Sun-Sat)
  // Designed to produce STABLE trend (consistent across all weeks)
  const profiles = {
    'Amoxicillin 500mg':    [3, 5, 7, 6, 5, 4, 3],
    'Paracetamol 500mg':    [6, 9, 11, 10, 9, 7, 5],
    'Cetirizine 10mg':      [4, 6, 7, 7, 6, 5, 4],
    'Omeprazole 20mg':      [5, 7, 8, 8, 7, 6, 5],
    'Vitamin D3 60000IU':   [4, 5, 5, 6, 5, 6, 5],
    'Pantoprazole 40mg':    [4, 6, 7, 7, 6, 5, 4],
    'Metformin 500mg':      [5, 7, 8, 8, 7, 6, 5],
    'Cetirizine 10mg':      [4, 6, 7, 7, 6, 5, 4],
    'Ibuprofen 400mg':      [5, 7, 8, 7, 6, 5, 4],
    'Doxycycline 100mg':    [3, 5, 6, 6, 5, 4, 3],
    'Metronidazole 400mg':  [3, 5, 6, 6, 5, 4, 3],
    'Levocetirizine 5mg':   [4, 6, 7, 7, 6, 5, 4],
    'Losartan 50mg':        [4, 6, 7, 7, 6, 5, 4],
    'Glimepiride 2mg':      [4, 6, 7, 7, 6, 5, 4],
    'Montelukast 10mg':     [4, 6, 7, 6, 5, 4, 3],
    'Rabeprazole 20mg':     [4, 6, 8, 7, 6, 5, 4],
    'Telmisartan 40mg':     [4, 6, 7, 7, 6, 5, 4],
    'Clopidogrel 75mg':     [3, 5, 6, 6, 5, 4, 3],
    'Sertraline 50mg':      [3, 4, 5, 5, 4, 3, 3],
    'Fluconazole 150mg':    [3, 5, 6, 6, 5, 4, 3],
    'Pregabalin 75mg':      [3, 4, 5, 5, 4, 4, 3],
    'Ondansetron 4mg':      [4, 6, 7, 7, 6, 5, 4],
    'Diclofenac 50mg':      [5, 7, 8, 8, 7, 6, 5],
    'Levothyroxine 50mcg':  [4, 5, 6, 6, 5, 5, 4],
    'Salbutamol 100mcg':    [3, 5, 6, 6, 5, 4, 3],
    'Clonazepam 0.5mg':     [3, 4, 5, 5, 4, 3, 3],
    'Aceclofenac 100mg':    [5, 7, 8, 8, 7, 6, 5],
    'Multivitamin Tablet':  [5, 6, 7, 7, 6, 7, 6],
    'Amlodipine 5mg':       [4, 6, 7, 7, 6, 5, 4],
    'Azithromycin 250mg':   [3, 5, 6, 6, 5, 4, 3],
    'Atorvastatin 10mg':    [4, 6, 7, 7, 6, 5, 4],
  }

  const defaultProfile = [4, 6, 7, 7, 6, 5, 4]

  // Delete existing forecast seed sales (keep the 50 real ones)
  // Keep only sales from Oct 2026 onwards (the 50 real sales)
  const cutoffDate = new Date('2026-09-28')
  const deleted = await Sale.deleteMany({ date: { $lt: cutoffDate } })
  console.log(`Deleted ${deleted.deletedCount} old forecast sales`)

  // Add 60 days of fresh stable sales data for ALL medicines
  // Starting from 2026-08-01 to 2026-09-29 (before the 50 real sales)
  const salesDocs = []
  const today = new Date('2026-10-31')

  for (const med of medicines) {
    const profile = profiles[med.name] || defaultProfile
    const sellingPrice = 60 // average price

    for (let i = 90; i >= 31; i--) {
      const date = new Date(today)
      date.setDate(today.getDate() - i)
      const dow = date.getDay()
      // Add small random variation but keep it consistent (stable trend)
      const qty = profile[dow] + (Math.floor(Math.random() * 2)) // only 0-1 variation
      salesDocs.push({
        customer: { name: 'Walk-in Customer' },
        medicines: [{ medicine: med._id, quantity: qty, sellingPrice }],
        totalAmount: qty * sellingPrice,
        paymentStatus: 'Paid',
        date,
      })
    }
  }

  // Assign invoice numbers
  const counter = await Counter.findByIdAndUpdate(
    { _id: 'invoiceNumber' },
    { $inc: { seq: salesDocs.length } },
    { new: true, upsert: true }
  )
  const startSeq = counter.seq - salesDocs.length + 1
  const withInvoices = salesDocs.map((s, i) => ({
    ...s,
    invoiceNumber: 'INV-F' + String(startSeq + i).padStart(6, '0'),
  }))

  await Sale.insertMany(withInvoices)
  console.log(`✅ Inserted ${withInvoices.length} fresh forecast sales (60 days × ${medicines.length} medicines)`)

  const totalSales = await Sale.countDocuments()
  console.log(`Total sales in DB: ${totalSales}`)
  process.exit(0)
}).catch(err => { console.error(err); process.exit(1) })
