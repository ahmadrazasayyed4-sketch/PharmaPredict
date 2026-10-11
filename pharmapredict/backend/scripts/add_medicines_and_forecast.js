require('dotenv').config()
const mongoose = require('mongoose')
const Medicine = require('../models/Medicine')
const Sale = require('../models/Sale')
const Counter = require('../models/Counter')
const Supplier = require('../models/Supplier')

mongoose.connect(process.env.MONGO_URI).then(async () => {
  console.log('Connected to MongoDB')

  // Get existing supplier
  let supplier = await Supplier.findOne({})
  if (!supplier) {
    supplier = await Supplier.create({
      name: 'Default Supplier', companyName: 'PharmaSupply Co.',
      email: 'supply@pharma.com', phone: '9800000000',
      address: 'Mumbai, Maharashtra'
    })
  }

  const today = new Date()
  const future = (d) => new Date(today.getTime() + d * 86400000)
  const past   = (d) => new Date(today.getTime() - d * 86400000)

  // ── 20 new medicines ──────────────────────────────────────────────────────
  const newMedicines = [
    { name: 'Ibuprofen 400mg',       genericName: 'Ibuprofen',          category: 'Analgesics',            manufacturer: 'Cipla Ltd',        batchNumber: 'IBU401', quantity: 180, minimumStock: 30, purchasePrice: 14, sellingPrice: 28,  expiryDate: future(400) },
    { name: 'Doxycycline 100mg',     genericName: 'Doxycycline',        category: 'Antibiotics',           manufacturer: 'Sun Pharma',       batchNumber: 'DOX101', quantity: 120, minimumStock: 25, purchasePrice: 52, sellingPrice: 98,  expiryDate: future(500) },
    { name: 'Metronidazole 400mg',   genericName: 'Metronidazole',      category: 'Antibiotics',           manufacturer: 'Alkem Labs',       batchNumber: 'MET401', quantity: 95,  minimumStock: 20, purchasePrice: 18, sellingPrice: 35,  expiryDate: future(350) },
    { name: 'Levocetirizine 5mg',    genericName: 'Levocetirizine',     category: 'Antihistamines',        manufacturer: 'Dr. Reddys',       batchNumber: 'LEV501', quantity: 200, minimumStock: 35, purchasePrice: 22, sellingPrice: 42,  expiryDate: future(600) },
    { name: 'Losartan 50mg',         genericName: 'Losartan Potassium', category: 'Antihypertensives',     manufacturer: 'Lupin Ltd',        batchNumber: 'LOS501', quantity: 160, minimumStock: 40, purchasePrice: 48, sellingPrice: 88,  expiryDate: future(450) },
    { name: 'Glimepiride 2mg',       genericName: 'Glimepiride',        category: 'Antidiabetics',         manufacturer: 'Sanofi India',     batchNumber: 'GLI201', quantity: 140, minimumStock: 30, purchasePrice: 35, sellingPrice: 65,  expiryDate: future(480) },
    { name: 'Montelukast 10mg',      genericName: 'Montelukast',        category: 'Respiratory',           manufacturer: 'Mankind Pharma',   batchNumber: 'MON101', quantity: 110, minimumStock: 25, purchasePrice: 60, sellingPrice: 115, expiryDate: future(520) },
    { name: 'Rabeprazole 20mg',      genericName: 'Rabeprazole',        category: 'Antacids',              manufacturer: 'Torrent Pharma',   batchNumber: 'RAB201', quantity: 130, minimumStock: 30, purchasePrice: 38, sellingPrice: 72,  expiryDate: future(390) },
    { name: 'Telmisartan 40mg',      genericName: 'Telmisartan',        category: 'Antihypertensives',     manufacturer: 'Glenmark Pharma',  batchNumber: 'TEL401', quantity: 175, minimumStock: 35, purchasePrice: 55, sellingPrice: 105, expiryDate: future(540) },
    { name: 'Clopidogrel 75mg',      genericName: 'Clopidogrel',        category: 'Cardiovascular',        manufacturer: 'Cipla Ltd',        batchNumber: 'CLO751', quantity: 90,  minimumStock: 20, purchasePrice: 72, sellingPrice: 138, expiryDate: future(460) },
    { name: 'Sertraline 50mg',       genericName: 'Sertraline HCl',     category: 'Psychiatric',           manufacturer: 'Pfizer India',     batchNumber: 'SER501', quantity: 70,  minimumStock: 15, purchasePrice: 85, sellingPrice: 162, expiryDate: future(700) },
    { name: 'Fluconazole 150mg',     genericName: 'Fluconazole',        category: 'Antifungals',           manufacturer: 'Abbott India',     batchNumber: 'FLU151', quantity: 85,  minimumStock: 20, purchasePrice: 42, sellingPrice: 80,  expiryDate: future(420) },
    { name: 'Pregabalin 75mg',       genericName: 'Pregabalin',         category: 'Neurology',             manufacturer: 'Sun Pharma',       batchNumber: 'PRE751', quantity: 60,  minimumStock: 15, purchasePrice: 95, sellingPrice: 182, expiryDate: future(580) },
    { name: 'Ondansetron 4mg',       genericName: 'Ondansetron',        category: 'Gastrointestinal',      manufacturer: 'Zydus Cadila',     batchNumber: 'OND401', quantity: 150, minimumStock: 30, purchasePrice: 28, sellingPrice: 55,  expiryDate: future(360) },
    { name: 'Diclofenac 50mg',       genericName: 'Diclofenac Sodium',  category: 'Analgesics',            manufacturer: 'Novartis India',   batchNumber: 'DIC501', quantity: 200, minimumStock: 40, purchasePrice: 12, sellingPrice: 24,  expiryDate: future(430) },
    { name: 'Levothyroxine 50mcg',   genericName: 'Levothyroxine',      category: 'Hormones',              manufacturer: 'Abbott India',     batchNumber: 'LEV501T',quantity: 120, minimumStock: 25, purchasePrice: 68, sellingPrice: 130, expiryDate: future(650) },
    { name: 'Salbutamol 100mcg',     genericName: 'Salbutamol',         category: 'Respiratory',           manufacturer: 'GSK India',        batchNumber: 'SAL101', quantity: 80,  minimumStock: 20, purchasePrice: 110, sellingPrice: 210, expiryDate: future(300) },
    { name: 'Clonazepam 0.5mg',      genericName: 'Clonazepam',         category: 'Psychiatric',           manufacturer: 'Roche India',      batchNumber: 'CLO051', quantity: 55,  minimumStock: 15, purchasePrice: 45, sellingPrice: 88,  expiryDate: future(480) },
    { name: 'Aceclofenac 100mg',     genericName: 'Aceclofenac',        category: 'Analgesics',            manufacturer: 'Alkem Labs',       batchNumber: 'ACE101', quantity: 165, minimumStock: 35, purchasePrice: 20, sellingPrice: 38,  expiryDate: future(410) },
    { name: 'Multivitamin Tablet',   genericName: 'Multivitamin',       category: 'Vitamins & Supplements',manufacturer: 'Himalaya Drug Co.',batchNumber: 'MUL001', quantity: 300, minimumStock: 50, purchasePrice: 75, sellingPrice: 145, expiryDate: future(730) },
  ]

  // Add supplier ref
  const medicinesWithSupplier = newMedicines.map(m => ({ ...m, supplier: supplier._id }))
  const inserted = await Medicine.insertMany(medicinesWithSupplier)
  console.log(`✅ Added ${inserted.length} new medicines`)

  // ── Add forecast sales data for 4 existing medicines from the image ──────
  // Cetirizine, Omeprazole, Vitamin D3, Pantoprazole
  const targets = await Medicine.find({
    name: { $in: ['Cetirizine 10mg', 'Omeprazole 20mg', 'Vitamin D3 60000IU', 'Pantoprazole 40mg'] }
  }, '_id name')

  console.log(`\nFound ${targets.length} medicines for forecast data:`)
  targets.forEach(m => console.log(`  ${m.name} (${m._id})`))

  // Daily demand profiles per medicine (units/day by day-of-week Sun-Sat)
  const profiles = {
    'Cetirizine 10mg':    [4, 6, 7, 6, 5, 4, 3],  // antihistamine - steady
    'Omeprazole 20mg':    [5, 7, 8, 8, 7, 6, 4],  // antacid - weekday higher
    'Vitamin D3 60000IU': [3, 4, 4, 5, 4, 5, 6],  // supplement - weekend higher
    'Pantoprazole 40mg':  [4, 6, 7, 7, 6, 5, 3],  // antacid - weekday higher
  }

  const salesDocs = []
  for (const med of targets) {
    const profile = profiles[med.name] || [4, 5, 6, 6, 5, 4, 3]
    // 60 days of history
    for (let i = 60; i >= 1; i--) {
      const date = past(i)
      const dow  = date.getDay()
      const qty  = profile[dow] + Math.floor(Math.random() * 3)
      salesDocs.push({
        customer: { name: 'Walk-in Customer' },
        medicines: [{ medicine: med._id, quantity: qty, sellingPrice: 60 }],
        totalAmount: qty * 60,
        paymentStatus: 'Paid',
        date,
      })
    }
  }

  // Assign invoice numbers
  const counter = await Counter.findByIdAndUpdate(
    { _id: 'invoiceNumber' },
    { $inc: { seq: salesDocs.length } },
    { new: true, upsert: true }
  )
  const startSeq = counter.seq - salesDocs.length + 1
  const withInvoices = salesDocs.map((s, i) => ({
    ...s,
    invoiceNumber: 'INV-' + String(startSeq + i).padStart(6, '0'),
  }))

  await Sale.insertMany(withInvoices)
  console.log(`✅ Added ${withInvoices.length} sales records for forecast (60 days × 4 medicines)`)

  // Final count
  const total = await Medicine.countDocuments()
  console.log(`\nTotal medicines in DB: ${total}`)
  process.exit(0)
}).catch(err => { console.error(err); process.exit(1) })
