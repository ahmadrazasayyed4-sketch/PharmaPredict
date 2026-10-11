require('dotenv').config()
const mongoose = require('mongoose')
const Medicine = require('../models/Medicine')

// Realistic purchase & selling prices by category (in INR)
// purchase price is what pharmacy pays, selling is what customer pays (~30-45% margin)
const CATEGORY_PRICES = {
  'Antibiotics':           { purchase: [35, 95],   selling: [65, 180]  },
  'Antibiotic':            { purchase: [35, 95],   selling: [65, 180]  },
  'Analgesics':            { purchase: [10, 45],   selling: [20, 85]   },
  'Analgesic':             { purchase: [10, 45],   selling: [20, 85]   },
  'Antipyretic':           { purchase: [10, 40],   selling: [18, 75]   },
  'Antacids':              { purchase: [25, 60],   selling: [48, 115]  },
  'Antacid':               { purchase: [25, 60],   selling: [48, 115]  },
  'Antidiabetics':         { purchase: [22, 75],   selling: [42, 145]  },
  'Antidiabetic':          { purchase: [22, 75],   selling: [42, 145]  },
  'Cardiovascular':        { purchase: [50, 130],  selling: [95, 250]  },
  'Antihypertensives':     { purchase: [35, 110],  selling: [68, 210]  },
  'Antihypertensive':      { purchase: [35, 110],  selling: [68, 210]  },
  'Antihistamines':        { purchase: [15, 50],   selling: [28, 95]   },
  'Antihistamine':         { purchase: [15, 50],   selling: [28, 95]   },
  'Vitamins & Supplements':{ purchase: [60, 150],  selling: [115, 290] },
  'Supplements':           { purchase: [60, 150],  selling: [115, 290] },
  'Vitamins':              { purchase: [55, 140],  selling: [105, 270] },
  'Dermatology':           { purchase: [30, 120],  selling: [58, 230]  },
  'Respiratory':           { purchase: [28, 90],   selling: [55, 175]  },
  'ENT':                   { purchase: [20, 70],   selling: [38, 135]  },
  'Neurology':             { purchase: [45, 140],  selling: [88, 270]  },
  'Antifungals':           { purchase: [30, 85],   selling: [58, 165]  },
  'Antifungal':            { purchase: [30, 85],   selling: [58, 165]  },
  'Antiviral':             { purchase: [55, 160],  selling: [105, 310] },
  'Antivirals':            { purchase: [55, 160],  selling: [105, 310] },
  'Hormones':              { purchase: [40, 130],  selling: [78, 250]  },
  'Hormone':               { purchase: [40, 130],  selling: [78, 250]  },
  'Ophthalmology':         { purchase: [35, 100],  selling: [68, 195]  },
  'Gastrointestinal':      { purchase: [25, 80],   selling: [48, 155]  },
  'Pain Relief':           { purchase: [12, 50],   selling: [22, 95]   },
  'Steroids':              { purchase: [30, 110],  selling: [58, 210]  },
  'Steroid':               { purchase: [30, 110],  selling: [58, 210]  },
  'Diuretics':             { purchase: [18, 65],   selling: [35, 125]  },
  'Diuretic':              { purchase: [18, 65],   selling: [35, 125]  },
  'Psychiatric':           { purchase: [45, 150],  selling: [88, 290]  },
  'Psychotropic':          { purchase: [45, 150],  selling: [88, 290]  },
  'default':               { purchase: [20, 80],   selling: [38, 155]  },
}

function rand(min, max) {
  return Math.round((min + Math.random() * (max - min)) * 100) / 100
}

function getPrices(category) {
  const key = Object.keys(CATEGORY_PRICES).find(k =>
    k.toLowerCase() === (category || '').toLowerCase()
  ) || 'default'
  const { purchase, selling } = CATEGORY_PRICES[key]
  const p = rand(purchase[0], purchase[1])
  // Ensure selling is always higher than purchase
  const s = Math.round((p * (1.35 + Math.random() * 0.25)) * 100) / 100
  return { purchasePrice: p, sellingPrice: s }
}

mongoose.connect(process.env.MONGO_URI).then(async () => {
  console.log('Connected to MongoDB')

  const medicines = await Medicine.find({})
  console.log(`Found ${medicines.length} medicines`)

  let updated = 0
  const bulkOps = medicines.map(med => {
    const { purchasePrice, sellingPrice } = getPrices(med.category)
    updated++
    return {
      updateOne: {
        filter: { _id: med._id },
        update: { $set: { purchasePrice, sellingPrice } }
      }
    }
  })

  await Medicine.bulkWrite(bulkOps)
  console.log(`✅ Updated prices for ${updated} medicines`)

  // Show sample
  const sample = await Medicine.find({}).limit(10).select('name category purchasePrice sellingPrice')
  console.log('\nSample updated medicines:')
  sample.forEach(m => {
    console.log(`  ${m.name.padEnd(30)} | ${(m.category||'').padEnd(20)} | Buy: ₹${m.purchasePrice} | Sell: ₹${m.sellingPrice}`)
  })

  process.exit(0)
}).catch(err => { console.error(err); process.exit(1) })
