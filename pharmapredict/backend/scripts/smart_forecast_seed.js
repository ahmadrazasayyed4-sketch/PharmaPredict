require('dotenv').config()
const mongoose = require('mongoose')
const Sale = require('../models/Sale')
const Counter = require('../models/Counter')
const Medicine = require('../models/Medicine')

mongoose.connect(process.env.MONGO_URI).then(async () => {
  console.log('Connected to MongoDB')

  const medicines = await Medicine.find({}, '_id name')
  console.log(`Found ${medicines.length} medicines`)

  // ── Profiles designed for MIXED trends ──────────────────────────────────
  // STABLE: consistent week-over-week (same base values)
  // INCREASING: base values grow slightly each week (+0.5 per week)

  const STABLE = {
    'Amoxicillin 500mg':    { base: [3,5,7,6,5,4,3],  trend: 'stable' },
    'Paracetamol 500mg':    { base: [6,9,11,10,9,7,5], trend: 'stable' },
    'Metformin 500mg':      { base: [5,7,8,8,7,6,5],  trend: 'stable' },
    'Cetirizine 10mg':      { base: [4,6,7,7,6,5,4],  trend: 'stable' },
    'Azithromycin 250mg':   { base: [3,5,6,6,5,4,3],  trend: 'stable' },
    'Vitamin D3 60000IU':   { base: [4,5,5,6,5,6,5],  trend: 'stable' },
    'Amlodipine 5mg':       { base: [4,6,7,7,6,5,4],  trend: 'stable' },
    'Ibuprofen 400mg':      { base: [5,7,8,7,6,5,4],  trend: 'stable' },
    'Doxycycline 100mg':    { base: [3,5,6,6,5,4,3],  trend: 'stable' },
    'Metronidazole 400mg':  { base: [3,5,6,6,5,4,3],  trend: 'stable' },
    'Levocetirizine 5mg':   { base: [4,6,7,7,6,5,4],  trend: 'stable' },
    'Losartan 50mg':        { base: [4,6,7,7,6,5,4],  trend: 'stable' },
    'Telmisartan 40mg':     { base: [4,6,7,7,6,5,4],  trend: 'stable' },
    'Clopidogrel 75mg':     { base: [3,5,6,6,5,4,3],  trend: 'stable' },
    'Sertraline 50mg':      { base: [3,4,5,5,4,3,3],  trend: 'stable' },
    'Fluconazole 150mg':    { base: [3,5,6,6,5,4,3],  trend: 'stable' },
    'Pregabalin 75mg':      { base: [3,4,5,5,4,4,3],  trend: 'stable' },
    'Levothyroxine 50mcg':  { base: [4,5,6,6,5,5,4],  trend: 'stable' },
    'Clonazepam 0.5mg':     { base: [3,4,5,5,4,3,3],  trend: 'stable' },
    'Aceclofenac 100mg':    { base: [5,7,8,8,7,6,5],  trend: 'stable' },
  }

  const INCREASING = {
    'Omeprazole 20mg':      { base: [4,6,7,7,6,5,4],  weeklyGrowth: 0.8 },
    'Pantoprazole 40mg':    { base: [4,6,7,7,6,5,4],  weeklyGrowth: 0.7 },
    'Rabeprazole 20mg':     { base: [4,6,8,7,6,5,4],  weeklyGrowth: 0.6 },
    'Glimepiride 2mg':      { base: [4,6,7,7,6,5,4],  weeklyGrowth: 0.5 },
    'Montelukast 10mg':     { base: [4,6,7,6,5,4,3],  weeklyGrowth: 0.6 },
    'Ondansetron 4mg':      { base: [4,6,7,7,6,5,4],  weeklyGrowth: 0.5 },
    'Diclofenac 50mg':      { base: [5,7,8,8,7,6,5],  weeklyGrowth: 0.7 },
    'Salbutamol 100mcg':    { base: [3,5,6,6,5,4,3],  weeklyGrowth: 0.5 },
    'Multivitamin Tablet':  { base: [5,6,7,7,6,7,6],  weeklyGrowth: 0.8 },
    'Atorvastatin 10mg':    { base: [4,6,7,7,6,5,4],  weeklyGrowth: 0.6 },
  }

  const defaultProfile = { base: [4,6,7,7,6,5,4], trend: 'stable' }

  const today = new Date('2026-10-31')
  const salesDocs = []

  for (const med of medicines) {
    const isIncreasing = INCREASING[med.name]
    const isStable = STABLE[med.name]
    const profile = isIncreasing || isStable || defaultProfile

    for (let i = 90; i >= 31; i--) {
      const date = new Date(today)
      date.setDate(today.getDate() - i)
      const dow = date.getDay()

      // Week number from start (0 = oldest week)
      const weekNum = Math.floor((90 - i) / 7)

      let qty
      if (isIncreasing) {
        // Gradually increasing: base + weeklyGrowth × weekNum
        qty = Math.round(profile.base[dow] + (profile.weeklyGrowth * weekNum) + Math.random())
      } else {
        // Stable: small random variation only
        qty = profile.base[dow] + Math.floor(Math.random() * 2)
      }

      qty = Math.max(1, qty)

      salesDocs.push({
        customer: { name: 'Walk-in Customer' },
        medicines: [{ medicine: med._id, quantity: qty, sellingPrice: 60 }],
        totalAmount: qty * 60,
        paymentStatus: 'Paid',
        date,
        isForecastData: true  // flag to hide from Sales page
      })
    }
  }

  // Assign invoice numbers with INV-S prefix (forecast/seed)
  const counter = await Counter.findByIdAndUpdate(
    { _id: 'invoiceNumber' },
    { $inc: { seq: salesDocs.length } },
    { new: true, upsert: true }
  )
  const startSeq = counter.seq - salesDocs.length + 1
  const withInvoices = salesDocs.map((s, i) => ({
    ...s,
    invoiceNumber: 'INV-S' + String(startSeq + i).padStart(6, '0'),
  }))

  await Sale.insertMany(withInvoices)
  console.log(`✅ Inserted ${withInvoices.length} forecast seeds (${medicines.length} medicines × 60 days)`)
  console.log(`   ${Object.keys(STABLE).length} stable medicines`)
  console.log(`   ${Object.keys(INCREASING).length} increasing medicines`)

  process.exit(0)
}).catch(err => { console.error(err); process.exit(1) })
