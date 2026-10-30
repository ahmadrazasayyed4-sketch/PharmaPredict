require('dotenv').config()
const mongoose = require('mongoose')
const Sale = require('../models/Sale')
const Counter = require('../models/Counter')
const Medicine = require('../models/Medicine')

mongoose.connect(process.env.MONGO_URI).then(async () => {
  console.log('Connected to MongoDB')

  // ── Step 1: Clear everything ─────────────────────────────────────────────
  await Sale.deleteMany({})
  console.log('Cleared all sales')

  const medicines = await Medicine.find({}, '_id name')
  const today = new Date('2026-10-31')
  const customers = [
    { name: 'Arjun Sharma',     phone: '9811001100' },
    { name: 'Priya Patel',      phone: '9822002200' },
    { name: 'Rahul Verma',      phone: '9833003300' },
    { name: 'Sunita Gupta',     phone: '9844004400' },
    { name: 'Amit Kumar',       phone: '9855005500' },
    { name: 'Anjali Singh',     phone: '9866006600' },
    { name: 'Vikram Mehta',     phone: '9877007700' },
    { name: 'Pooja Nair',       phone: '9888008800' },
    { name: 'Rajesh Iyer',      phone: '9899009900' },
    { name: 'Meera Reddy',      phone: '9800110011' },
    { name: 'Suresh Babu',      phone: '9811220022' },
    { name: 'Kavita Joshi',     phone: '9822330033' },
    { name: 'Deepak Malhotra',  phone: '9833440044' },
    { name: 'Ananya Mishra',    phone: '9844550055' },
    { name: 'Kiran Desai',      phone: '9855660066' },
    { name: 'Mohit Agarwal',    phone: '9866770077' },
    { name: 'Ritu Saxena',      phone: '9877880088' },
    { name: 'Sanjay Tiwari',    phone: '9888990099' },
    { name: 'Neha Chopra',      phone: '9899100011' },
    { name: 'Arun Pillai',      phone: '9800220022' },
    { name: 'Divya Rao',        phone: '9811330033' },
    { name: 'Manish Bhatia',    phone: '9822440044' },
    { name: 'Smita Kulkarni',   phone: '9833550055' },
    { name: 'Nitin Jain',       phone: '9844660066' },
    { name: 'Geeta Menon',      phone: '9855770077' },
  ]

  // ── Step 2: 50 real visible sales (last 25 days, 2/day) ─────────────────
  const realSales = []
  for (let i = 24; i >= 0; i--) {
    const date = new Date(today)
    date.setDate(today.getDate() - i)
    const med1 = medicines[i % medicines.length]
    const med2 = medicines[(i + 1) % medicines.length]
    const c1 = customers[i % customers.length]
    const c2 = customers[(i + 2) % customers.length]
    const qty1 = 2 + Math.floor(Math.random() * 4)
    const qty2 = 1 + Math.floor(Math.random() * 3)

    realSales.push({
      customer: c1,
      medicines: [{ medicine: med1._id, quantity: qty1, sellingPrice: 60 }],
      totalAmount: qty1 * 60,
      paymentStatus: ['Paid', 'Paid', 'Paid', 'Pending', 'Partial'][i % 5],
      date,
      isForecastData: false
    })
    realSales.push({
      customer: c2,
      medicines: [{ medicine: med2._id, quantity: qty2, sellingPrice: 60 }],
      totalAmount: qty2 * 60,
      paymentStatus: ['Paid', 'Paid', 'Pending', 'Paid', 'Paid'][i % 5],
      date,
      isForecastData: false
    })
  }

  // ── Step 3: Forecast seed sales (60 days, hidden from Sales page) ────────
  // STABLE medicines (12): consistent weekly pattern
  const STABLE = [
    'Amoxicillin 500mg', 'Paracetamol 500mg', 'Metformin 500mg',
    'Azithromycin 250mg', 'Vitamin D3 60000IU', 'Amlodipine 5mg',
    'Ibuprofen 400mg', 'Doxycycline 100mg', 'Metronidazole 400mg',
    'Levocetirizine 5mg', 'Losartan 50mg', 'Telmisartan 40mg',
  ]

  // INCREASING medicines (10): demand grows each week
  const INCREASING = [
    'Omeprazole 20mg', 'Pantoprazole 40mg', 'Rabeprazole 20mg',
    'Montelukast 10mg', 'Ondansetron 4mg', 'Diclofenac 50mg',
    'Salbutamol 100mcg', 'Multivitamin Tablet', 'Atorvastatin 10mg',
    'Aceclofenac 100mg',
  ]

  // DECREASING medicines (10): demand drops each week
  const DECREASING = [
    'Cetirizine 10mg', 'Glimepiride 2mg', 'Clopidogrel 75mg',
    'Sertraline 50mg', 'Fluconazole 150mg', 'Pregabalin 75mg',
    'Levothyroxine 50mcg', 'Clonazepam 0.5mg', 'Atorvastatin 10mg',
    'Sertraline 50mg',
  ]

  const BASE_PROFILE = [4, 6, 7, 7, 6, 5, 4]

  const forecastSales = []
  for (const med of medicines) {
    let trendType = 'stable'
    if (INCREASING.includes(med.name)) trendType = 'increasing'
    else if (DECREASING.includes(med.name)) trendType = 'decreasing'

    for (let i = 90; i >= 31; i--) {
      const date = new Date(today)
      date.setDate(today.getDate() - i)
      const dow = date.getDay()
      const weekNum = Math.floor((90 - i) / 7)
      const base = BASE_PROFILE[dow]

      let qty
      if (trendType === 'stable') {
        qty = base + Math.floor(Math.random() * 2)
      } else if (trendType === 'increasing') {
        qty = Math.max(1, base + Math.round(weekNum * 0.7) + Math.floor(Math.random() * 2))
      } else { // decreasing
        qty = Math.max(1, base - Math.round(weekNum * 0.6) + Math.floor(Math.random() * 2))
      }

      forecastSales.push({
        customer: { name: 'Walk-in Customer' },
        medicines: [{ medicine: med._id, quantity: qty, sellingPrice: 60 }],
        totalAmount: qty * 60,
        paymentStatus: 'Paid',
        date,
        isForecastData: true
      })
    }
  }

  // ── Step 4: Assign invoice numbers and insert ────────────────────────────
  const allSales = [...realSales, ...forecastSales]
  const counter = await Counter.findByIdAndUpdate(
    { _id: 'invoiceNumber' },
    { $inc: { seq: allSales.length } },
    { new: true, upsert: true }
  )
  const startSeq = counter.seq - allSales.length + 1
  const withInvoices = allSales.map((s, i) => ({
    ...s,
    invoiceNumber: s.isForecastData
      ? 'INV-S' + String(startSeq + i).padStart(6, '0')
      : 'INV-' + String(startSeq + i).padStart(6, '0')
  }))

  await Sale.insertMany(withInvoices)

  const realCount = await Sale.countDocuments({ isForecastData: { $ne: true } })
  const fcCount = await Sale.countDocuments({ isForecastData: true })

  console.log(`\n✅ Done!`)
  console.log(`   Real sales (Sales page): ${realCount}`)
  console.log(`   Forecast seeds (hidden): ${fcCount}`)
  console.log(`   Stable medicines: ${STABLE.length}`)
  console.log(`   Increasing medicines: ${INCREASING.length}`)
  console.log(`   Decreasing medicines: ${DECREASING.length}`)

  process.exit(0)
}).catch(err => { console.error(err); process.exit(1) })
