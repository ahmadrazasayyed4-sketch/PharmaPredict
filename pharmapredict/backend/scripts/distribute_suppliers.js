require('dotenv').config()
const mongoose = require('mongoose')
const Medicine = require('../models/Medicine')
const Supplier = require('../models/Supplier')

mongoose.connect(process.env.MONGO_URI).then(async () => {
  const suppliers = await Supplier.find({})

  // Assign suppliers based on manufacturer
  const manufacturerMap = {
    'Cipla Ltd':           'Cipla Pharmaceuticals Ltd',
    'Sun Pharma':          'Sun Pharmaceutical Ltd',
    'Dr. Reddys':          'Dr. Reddys Laboratories',
    'Alkem Labs':          'Alkem Laboratories Ltd',
    'Lupin Ltd':           'Lupin Pharmaceuticals Ltd',
    'Mankind Pharma':      'Mankind Pharma Ltd',
    'Zydus Cadila':        'Zydus Cadila Healthcare',
    'Abbott India':        'Abbott India Ltd',
    'Torrent Pharma':      'Torrent Pharmaceuticals Ltd',
    'Pfizer India':        'Pfizer India Ltd',
    'Glenmark Pharma':     'Glenmark Pharmaceuticals',
    'Novartis India':      'Novartis India Ltd',
    'Sanofi India':        'GenMed Pharma',
    'GSK India':           'PharmaTech Supplies',
    'Roche India':         'HealthFirst Wholesale',
    'Himalaya Drug Co.':   'MediCare Distributors',
  }

  const supplierByName = {}
  suppliers.forEach(s => supplierByName[s.companyName] = s._id)

  const medicines = await Medicine.find({}).populate('supplier', 'companyName')
  let updated = 0

  for (const med of medicines) {
    const targetCompany = manufacturerMap[med.manufacturer]
    if (targetCompany && supplierByName[targetCompany]) {
      await Medicine.findByIdAndUpdate(med._id, { supplier: supplierByName[targetCompany] })
      updated++
    }
  }

  // Show final result
  const final = await Medicine.find({}).populate('supplier', 'companyName').sort({ name: 1 })
  console.log('=== MEDICINES WITH CORRECT SUPPLIERS ===')
  final.forEach(m => {
    console.log(`  ${m.name.padEnd(30)} | ${m.manufacturer.padEnd(20)} | ${m.supplier?.companyName || '—'}`)
  })
  console.log(`\n✅ Updated ${updated} medicines with correct suppliers`)
  process.exit(0)
}).catch(err => { console.error(err); process.exit(1) })
