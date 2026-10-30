require('dotenv').config()
const mongoose = require('mongoose')
const Supplier = require('../models/Supplier')
const Medicine = require('../models/Medicine')

mongoose.connect(process.env.MONGO_URI).then(async () => {
  console.log('Connected to MongoDB')

  // Proper supplier names to replace generic ones
  const properNames = [
    { companyName: 'Cipla Pharmaceuticals Ltd',    name: 'Ramesh Agarwal',  email: 'supply@cipla.com',       phone: '9811001100', address: 'Mumbai, Maharashtra',      gstNumber: '27AABCC1234D1Z5' },
    { companyName: 'Sun Pharmaceutical Ltd',        name: 'Priya Menon',     email: 'orders@sunpharma.com',   phone: '9822002200', address: 'Vadodara, Gujarat',        gstNumber: '24AABCS5678E2F6' },
    { companyName: 'Dr. Reddys Laboratories',       name: 'Anil Reddy',      email: 'sales@drreddys.com',     phone: '9833003300', address: 'Hyderabad, Telangana',     gstNumber: '36AAACR9012G3H7' },
    { companyName: 'Alkem Laboratories Ltd',        name: 'Sunita Joshi',    email: 'supply@alkem.com',       phone: '9844004400', address: 'Mumbai, Maharashtra',      gstNumber: '27AAACA3456I4J8' },
    { companyName: 'Lupin Pharmaceuticals Ltd',     name: 'Vikram Shah',     email: 'orders@lupin.com',       phone: '9855005500', address: 'Mumbai, Maharashtra',      gstNumber: '27AAACL7890K5L9' },
    { companyName: 'Mankind Pharma Ltd',            name: 'Deepak Gupta',    email: 'supply@mankind.com',     phone: '9866006600', address: 'New Delhi, Delhi',         gstNumber: '07AAACM2345M6N1' },
    { companyName: 'Zydus Cadila Healthcare',       name: 'Hetal Patel',     email: 'orders@zydus.com',       phone: '9877007700', address: 'Ahmedabad, Gujarat',       gstNumber: '24AAACZ6789N7O2' },
    { companyName: 'Abbott India Ltd',              name: 'Sanjay Mehta',    email: 'supply@abbott.com',      phone: '9888008800', address: 'Mumbai, Maharashtra',      gstNumber: '27AAACA1234O8P3' },
    { companyName: 'Torrent Pharmaceuticals Ltd',   name: 'Kiran Desai',     email: 'orders@torrent.com',     phone: '9899009900', address: 'Ahmedabad, Gujarat',       gstNumber: '24AAACT5678P9Q4' },
    { companyName: 'Pfizer India Ltd',              name: 'Monica Sharma',   email: 'supply@pfizer.com',      phone: '9800110011', address: 'Mumbai, Maharashtra',      gstNumber: '27AAACP9012Q1R5' },
    { companyName: 'Glenmark Pharmaceuticals',      name: 'Rahul Nair',      email: 'orders@glenmark.com',    phone: '9811220022', address: 'Mumbai, Maharashtra',      gstNumber: '27AAACG3456R2S6' },
    { companyName: 'Novartis India Ltd',            name: 'Anjali Singh',    email: 'supply@novartis.com',    phone: '9822330033', address: 'Mumbai, Maharashtra',      gstNumber: '27AAACN7890S3T7' },
  ]

  // Find all generic suppliers
  const genericSuppliers = await Supplier.find({ companyName: /^Health Supplies Co\./ }).sort({ companyName: 1 })
  console.log(`Found ${genericSuppliers.length} generic suppliers to rename`)

  for (let i = 0; i < genericSuppliers.length; i++) {
    const proper = properNames[i % properNames.length]
    await Supplier.findByIdAndUpdate(genericSuppliers[i]._id, {
      companyName: proper.companyName,
      name: proper.name,
      email: proper.email,
      phone: proper.phone,
      address: proper.address,
      gstNumber: proper.gstNumber,
    })
    console.log(`  Renamed: "Health Supplies Co. ${i+1}" → "${proper.companyName}"`)
  }

  // Show all medicines with their suppliers now
  const medicines = await Medicine.find({}).populate('supplier', 'companyName').sort({ name: 1 })
  console.log('\n=== ALL MEDICINES WITH SUPPLIERS ===')
  medicines.forEach(m => {
    console.log(`  ${m.name.padEnd(30)} | ${m.supplier?.companyName || '—'}`)
  })

  console.log(`\n✅ Done. ${genericSuppliers.length} suppliers renamed.`)
  process.exit(0)
}).catch(err => { console.error(err); process.exit(1) })
