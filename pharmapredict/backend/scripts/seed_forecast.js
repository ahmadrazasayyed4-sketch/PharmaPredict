require('dotenv').config()
const mongoose = require('mongoose')
const Sale = require('../models/Sale')
const Counter = require('../models/Counter')

const AMOX_ID = '6a85b8374b541f9890412423' // Amoxicillin 500mg
const PARA_ID = '6a85b8374b541f9890412424' // Paracetamol 500mg

mongoose.connect(process.env.MONGO_URI).then(async () => {
  console.log('Connected to MongoDB')

  const today = new Date('2026-08-19')
  const salesDocs = []

  // 60 days of realistic sales data (skip day 0 = today, already has 1 record)
  for (let i = 59; i >= 1; i--) {
    const date = new Date(today)
    date.setDate(today.getDate() - i)

    const dow = date.getDay() // 0=Sun, 1=Mon...

    // Amoxicillin: 2-8 units/day, higher Mon-Wed (antibiotic pattern)
    const amoxBase = [3, 5, 7, 6, 5, 3, 2][dow]
    const amoxQty  = amoxBase + Math.floor(Math.random() * 3)

    // Paracetamol: 5-15 units/day, higher weekdays (pain relief pattern)
    const paraBase = [6, 10, 12, 11, 9, 7, 5][dow]
    const paraQty  = paraBase + Math.floor(Math.random() * 4)

    salesDocs.push({
      customer: { name: 'Walk-in Customer' },
      medicines: [{ medicine: new mongoose.Types.ObjectId(AMOX_ID), quantity: amoxQty, sellingPrice: 85 }],
      totalAmount: amoxQty * 85,
      paymentStatus: 'Paid',
      date: date,
    })

    salesDocs.push({
      customer: { name: 'Walk-in Customer' },
      medicines: [{ medicine: new mongoose.Types.ObjectId(PARA_ID), quantity: paraQty, sellingPrice: 25 }],
      totalAmount: paraQty * 25,
      paymentStatus: 'Paid',
      date: date,
    })
  }

  // Assign invoice numbers in bulk
  const counter = await Counter.findByIdAndUpdate(
    { _id: 'invoiceNumber' },
    { $inc: { seq: salesDocs.length } },
    { new: true, upsert: true }
  )
  const startSeq = counter.seq - salesDocs.length + 1

  const withInvoices = salesDocs.map((s, idx) => ({
    ...s,
    invoiceNumber: 'INV-' + String(startSeq + idx).padStart(6, '0'),
  }))

  await Sale.insertMany(withInvoices)
  console.log(`✅ Inserted ${withInvoices.length} sales records`)

  const amoxCount = await Sale.countDocuments({ 'medicines.medicine': new mongoose.Types.ObjectId(AMOX_ID) })
  const paraCount = await Sale.countDocuments({ 'medicines.medicine': new mongoose.Types.ObjectId(PARA_ID) })
  console.log(`Amoxicillin 500mg — ${amoxCount} sale records in DB`)
  console.log(`Paracetamol 500mg — ${paraCount} sale records in DB`)

  process.exit(0)
}).catch(err => { console.error(err); process.exit(1) })
