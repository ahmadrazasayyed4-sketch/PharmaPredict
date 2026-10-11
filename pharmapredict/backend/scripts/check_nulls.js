require('dotenv').config()
const mongoose = require('mongoose')
const Medicine = require('../models/Medicine')

mongoose.connect(process.env.MONGO_URI).then(async () => {
  const total       = await Medicine.countDocuments()
  const nullNames   = await Medicine.countDocuments({ name: null })
  const emptyNames  = await Medicine.countDocuments({ name: '' })
  const withNames   = await Medicine.countDocuments({ name: { $exists: true, $nin: [null, ''] } })

  console.log('Total      :', total)
  console.log('Null name  :', nullNames)
  console.log('Empty name :', emptyNames)
  console.log('Has name   :', withNames)

  if (nullNames > 0) {
    const sample = await Medicine.find({ name: null }).limit(3).select('name category batchNumber quantity')
    console.log('\nSample null-name records:')
    sample.forEach(m => console.log(' ', JSON.stringify({ id: m._id, name: m.name, category: m.category, batch: m.batchNumber, qty: m.quantity })))
  }

  process.exit(0)
}).catch(err => { console.error(err); process.exit(1) })
