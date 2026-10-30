require('dotenv').config()
const mongoose = require('mongoose')
const Medicine = require('../models/Medicine')
const Supplier = require('../models/Supplier')

mongoose.connect(process.env.MONGO_URI).then(async () => {
  console.log('Connected to MongoDB')

  // Get existing suppliers
  const suppliers = await Supplier.find({})
  console.log(`Found ${suppliers.length} suppliers:`)
  suppliers.forEach(s => console.log(`  ${s._id} → ${s.companyName}`))

  // Count medicines without supplier
  const noSupplier = await Medicine.countDocuments({ supplier: null })
  console.log(`\nMedicines without supplier: ${noSupplier}`)

  if (suppliers.length === 0) {
    console.log('No suppliers found. Creating suppliers first...')
    return process.exit(1)
  }

  // Assign suppliers based on manufacturer → supplier mapping
  const supplierMap = {
    'Cipla Ltd':         suppliers[0]._id,
    'Sun Pharma':        suppliers[1]._id,
    'Dr. Reddys':        suppliers[2]._id,
    'Dr. Reddy\'s':      suppliers[2]._id,
    'Alkem Labs':        suppliers[3 % suppliers.length]._id,
    'Lupin Ltd':         suppliers[0]._id,
    'Mankind Pharma':    suppliers[1]._id,
    'Zydus Cadila':      suppliers[2]._id,
    'Abbott India':      suppliers[3 % suppliers.length]._id,
    'Torrent Pharma':    suppliers[0]._id,
    'Pfizer India':      suppliers[1]._id,
    'Glenmark Pharma':   suppliers[2]._id,
    'Sanofi India':      suppliers[3 % suppliers.length]._id,
    'Novartis India':    suppliers[0]._id,
    'GSK India':         suppliers[1]._id,
    'Roche India':       suppliers[2]._id,
    'Himalaya Drug Co.': suppliers[3 % suppliers.length]._id,
  }

  const medicines = await Medicine.find({ supplier: null })
  let updated = 0

  for (const med of medicines) {
    const supplierId = supplierMap[med.manufacturer] || suppliers[updated % suppliers.length]._id
    await Medicine.findByIdAndUpdate(med._id, { supplier: supplierId })
    updated++
  }

  // Also update all medicines to ensure supplier is set
  const allMeds = await Medicine.find({}).populate('supplier', 'companyName')
  console.log(`\n✅ Updated ${updated} medicines with supplier`)
  console.log('\nSample medicines with suppliers:')
  allMeds.slice(0, 10).forEach(m => {
    console.log(`  ${m.name.padEnd(30)} | Supplier: ${m.supplier?.companyName || '—'}`)
  })

  console.log(`\nTotal medicines: ${allMeds.length}`)
  process.exit(0)
}).catch(err => { console.error(err); process.exit(1) })
