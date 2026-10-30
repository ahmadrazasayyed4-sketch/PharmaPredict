require('dotenv').config()
const mongoose = require('mongoose')
const Sale = require('../models/Sale')
const Counter = require('../models/Counter')
const Medicine = require('../models/Medicine')

mongoose.connect(process.env.MONGO_URI).then(async () => {
  console.log('Connected to MongoDB')

  await Sale.deleteMany({})
  console.log('Cleared all sales')

  const medicines = await Medicine.find({}, '_id name')
  const today = new Date('2026-10-31')

  const customers = [
    { name: 'Arjun Sharma',    phone: '9811001100' },
    { name: 'Priya Patel',     phone: '9822002200' },
    { name: 'Rahul Verma',     phone: '9833003300' },
    { name: 'Sunita Gupta',    phone: '9844004400' },
    { name: 'Amit Kumar',      phone: '9855005500' },
    { name: 'Anjali Singh',    phone: '9866006600' },
    { name: 'Vikram Mehta',    phone: '9877007700' },
    { name: 'Pooja Nair',      phone: '9888008800' },
    { name: 'Rajesh Iyer',     phone: '9899009900' },
    { name: 'Meera Reddy',     phone: '9800110011' },
    { name: 'Suresh Babu',     phone: '9811220022' },
    { name: 'Kavita Joshi',    phone: '9822330033' },
    { name: 'Deepak Malhotra', phone: '9833440044' },
    { name: 'Ananya Mishra',   phone: '9844550055' },
    { name: 'Kiran Desai',     phone: '9855660066' },
    { name: 'Mohit Agarwal',   phone: '9866770077' },
    { name: 'Ritu Saxena',     phone: '9877880088' },
    { name: 'Sanjay Tiwari',   phone: '9888990099' },
    { name: 'Neha Chopra',     phone: '9899100011' },
    { name: 'Arun Pillai',     phone: '9800220022' },
    { name: 'Divya Rao',       phone: '9811330033' },
    { name: 'Manish Bhatia',   phone: '9822440044' },
    { name: 'Smita Kulkarni',  phone: '9833550055' },
    { name: 'Nitin Jain',      phone: '9844660066' },
    { name: 'Geeta Menon',     phone: '9855770077' },
  ]

  // Trend assignment — 10 each for clear differentiation
  const TREND_MAP = {}
  const medNames = medicines.map(m => m.name)

  // Assign trends based on index for even distribution
  medicines.forEach((m, i) => {
    if (i % 3 === 0) TREND_MAP[m._id.toString()] = 'stable'
    else if (i % 3 === 1) TREND_MAP[m._id.toString()] = 'increasing'
    else TREND_MAP[m._id.toString()] = 'decreasing'
  })

  // ── Forecast seed sales: 90 days history ────────────────────────────────
  const forecastSales = []
  for (const med of medicines) {
    const trendType = TREND_MAP[med._id.toString()]

    for (let i = 90; i >= 1; i--) {
      const date = new Date(today)
      date.setDate(today.getDate() - i)
      const dow = date.getDay()
      const weekNum = Math.floor((90 - i) / 7)  // 0 = oldest, 12 = newest

      // Base quantity: 5 for weekday, 3 for weekend
      const isWeekend = (dow === 0 || dow === 6)
      const base = isWeekend ? 3 : 5

      let qty
      if (trendType === 'stable') {
        // Consistent: same pattern every week
        qty = base + (dow === 2 || dow === 3 ? 2 : 0) + Math.floor(Math.random() * 2)
      } else if (trendType === 'increasing') {
        // Growing: +1 unit every 2 weeks
        qty = base + Math.floor(weekNum / 2) + Math.floor(Math.random() * 2)
      } else {
        // Declining: starts high, drops
        qty = Math.max(1, (base + 6) - Math.floor(weekNum / 2) + Math.floor(Math.random() * 2))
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

  // ── 50 real visible sales (last 25 days × 2 per day) ─────────────────────
  const realSales = []
  for (let i = 24; i >= 0; i--) {
    const date = new Date(today)
    date.setDate(today.getDate() - i)
    const med1 = medicines[i % medicines.length]
    const med2 = medicines[(i + 3) % medicines.length]
    const c1 = customers[i % customers.length]
    const c2 = customers[(i + 5) % customers.length]

    // Quantities consistent with forecast seed (5-8 range)
    const qty1 = 4 + Math.floor(Math.random() * 4)
    const qty2 = 3 + Math.floor(Math.random() * 4)

    realSales.push({
      customer: c1,
      medicines: [{ medicine: med1._id, quantity: qty1, sellingPrice: 60 }],
      totalAmount: qty1 * 60,
      paymentStatus: ['Paid','Paid','Paid','Pending','Partial'][i % 5],
      date,
      isForecastData: false
    })
    realSales.push({
      customer: c2,
      medicines: [{ medicine: med2._id, quantity: qty2, sellingPrice: 60 }],
      totalAmount: qty2 * 60,
      paymentStatus: ['Paid','Paid','Pending','Paid','Paid'][i % 5],
      date,
      isForecastData: false
    })
  }

  // ── Insert all ────────────────────────────────────────────────────────────
  const allSales = [...forecastSales, ...realSales]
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
  const fcCount   = await Sale.countDocuments({ isForecastData: true })

  const stable   = medicines.filter((_, i) => i % 3 === 0).length
  const increase = medicines.filter((_, i) => i % 3 === 1).length
  const decrease = medicines.filter((_, i) => i % 3 === 2).length

  console.log(`\n✅ Setup complete!`)
  console.log(`   Real sales on Sales page : ${realCount}`)
  console.log(`   Forecast seeds (hidden)  : ${fcCount}`)
  console.log(`   Stable trend medicines   : ${stable}`)
  console.log(`   Increasing trend         : ${increase}`)
  console.log(`   Decreasing trend         : ${decrease}`)

  process.exit(0)
}).catch(err => { console.error(err); process.exit(1) })
