require('dotenv').config()
const mongoose = require('mongoose')
const Medicine = require('../models/Medicine')

mongoose.connect(process.env.MONGO_URI).then(async () => {
  console.log('Connected to MongoDB')

  const totalBefore = await Medicine.countDocuments()
  console.log('Total medicines before:', totalBefore)

  // ── Step 1: Find duplicates by name + batchNumber (exact duplicates) ──
  const exactDups = await Medicine.aggregate([
    {
      $group: {
        _id: { name: '$name', batchNumber: '$batchNumber' },
        count: { $sum: 1 },
        ids: { $push: '$_id' },
        // Keep the one with most recent createdAt (first in ids = oldest)
        latestId: { $last: '$_id' }
      }
    },
    { $match: { count: { $gt: 1 } } }
  ])

  console.log(`\nFound ${exactDups.length} duplicate name+batch groups`)

  let exactRemoved = 0
  for (const group of exactDups) {
    // Keep the first (oldest), delete the rest
    const toDelete = group.ids.slice(1) // keep ids[0], remove the rest
    await Medicine.deleteMany({ _id: { $in: toDelete } })
    exactRemoved += toDelete.length
    console.log(`  Removed ${toDelete.length} duplicate(s) of: ${group._id.name} (Batch: ${group._id.batchNumber})`)
  }

  console.log(`\n✅ Removed ${exactRemoved} exact duplicates (same name + batch number)`)

  // ── Step 2: Find duplicates by name only (same medicine, different batch) ──
  const nameDups = await Medicine.aggregate([
    {
      $group: {
        _id: '$name',
        count: { $sum: 1 },
        ids: { $push: '$_id' }
      }
    },
    { $match: { count: { $gt: 1 } } },
    { $sort: { count: -1 } }
  ])

  console.log(`\nFound ${nameDups.length} medicines with same name but different batches`)
  console.log('(These are kept as they represent different stock batches — not removed)\n')
  nameDups.slice(0, 15).forEach(d => {
    console.log(`  "${d._id}" — ${d.count} entries`)
  })

  const totalAfter = await Medicine.countDocuments()
  console.log(`\n=== SUMMARY ===`)
  console.log(`Before : ${totalBefore} medicines`)
  console.log(`Removed: ${exactRemoved} exact duplicates`)
  console.log(`After  : ${totalAfter} medicines`)

  process.exit(0)
}).catch(err => { console.error(err); process.exit(1) })
