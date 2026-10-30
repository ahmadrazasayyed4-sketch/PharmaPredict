require('dotenv').config()
const mongoose = require('mongoose')
const Sale = require('../models/Sale')

mongoose.connect(process.env.MONGO_URI).then(async () => {
  console.log('Connected to MongoDB')

  // Realistic Indian customer names with phone numbers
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
    { name: 'Sachin Yadav',     phone: '9866880088' },
    { name: 'Pallavi Shukla',   phone: '9877990099' },
    { name: 'Vinod Naik',       phone: '9888100011' },
    { name: 'Rekha Pandey',     phone: '9899220022' },
    { name: 'Ashok Srivastava', phone: '9800330033' },
  ]

  // Find all sales with Walk-in Customer name
  const walkInSales = await Sale.find({
    $or: [
      { 'customer.name': 'Walk-in Customer' },
      { 'customer.name': { $exists: false } },
      { 'customer.name': '' },
      { 'customer.name': null },
    ]
  })

  console.log(`Found ${walkInSales.length} sales with generic customer names`)

  let updated = 0
  for (let i = 0; i < walkInSales.length; i++) {
    const c = customers[i % customers.length]
    await Sale.findByIdAndUpdate(walkInSales[i]._id, {
      'customer.name':  c.name,
      'customer.phone': c.phone,
    })
    updated++
  }

  console.log(`✅ Updated ${updated} sales with real customer names`)

  // Show sample
  const sample = await Sale.find({}).sort({ date: -1 }).limit(10)
  console.log('\nSample sales with customer names:')
  sample.forEach(s => {
    console.log(`  ${s.invoiceNumber} | ${s.customer?.name?.padEnd(22)} | ${s.customer?.phone}`)
  })

  const total = await Sale.countDocuments()
  console.log(`\nTotal sales in DB: ${total}`)
  process.exit(0)
}).catch(err => { console.error(err); process.exit(1) })
