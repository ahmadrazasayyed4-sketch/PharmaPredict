require('dotenv').config()
const mongoose = require('mongoose')
const bcrypt = require('bcryptjs')

const User = require('../models/User')
const Supplier = require('../models/Supplier')
const Medicine = require('../models/Medicine')
const Sale = require('../models/Sale')
const Purchase = require('../models/Purchase')
const Alert = require('../models/Alert')
const Counter = require('../models/Counter')

async function seed() {
  await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/pharmapredict')
  console.log('Connected to MongoDB')

  // Clear existing
  await Promise.all([
    Supplier.deleteMany({}), Medicine.deleteMany({}),
    Sale.deleteMany({}), Purchase.deleteMany({}),
    Alert.deleteMany({}), Counter.deleteMany({})
  ])
  console.log('Cleared existing data')

  // Suppliers
  const suppliers = await Supplier.insertMany([
    { name: 'Rajesh Kumar', companyName: 'MediCare Distributors', email: 'rajesh@medicare.com', phone: '9876543210', address: '12, MG Road, Bangalore, Karnataka', gstNumber: '29ABCDE1234F1Z5' },
    { name: 'Priya Sharma', companyName: 'PharmaTech Supplies', email: 'priya@pharmatech.com', phone: '9845012345', address: '45, Anna Salai, Chennai, Tamil Nadu', gstNumber: '33XYZAB5678G2H6' },
    { name: 'Mohammed Ali', companyName: 'HealthFirst Wholesale', email: 'ali@healthfirst.com', phone: '9901234567', address: '78, Park Street, Kolkata, West Bengal', gstNumber: '19PQRST9012J3K7' },
    { name: 'Sunita Patel', companyName: 'GenMed Pharma', email: 'sunita@genmed.com', phone: '9712345678', address: '33, SG Highway, Ahmedabad, Gujarat', gstNumber: '24MNOPQ3456L4M8' },
  ])
  console.log(`Created ${suppliers.length} suppliers`)

  const today = new Date()
  const future = (days) => new Date(today.getTime() + days * 24 * 60 * 60 * 1000)
  const past = (days) => new Date(today.getTime() - days * 24 * 60 * 60 * 1000)

  // Medicines
  const medicines = await Medicine.insertMany([
    { name: 'Amoxicillin 500mg', genericName: 'Amoxicillin', category: 'Antibiotics', manufacturer: 'Cipla Ltd', batchNumber: 'BT-2024-001', quantity: 250, minimumStock: 50, purchasePrice: 45.00, sellingPrice: 85.00, manufacturingDate: past(180), expiryDate: future(365), supplier: suppliers[0]._id, description: 'Broad spectrum antibiotic for bacterial infections' },
    { name: 'Paracetamol 500mg', genericName: 'Paracetamol', category: 'Analgesics', manufacturer: 'Sun Pharma', batchNumber: 'BT-2024-002', quantity: 18, minimumStock: 100, purchasePrice: 12.00, sellingPrice: 25.00, manufacturingDate: past(90), expiryDate: future(540), supplier: suppliers[1]._id, description: 'Fever and pain relief' },
    { name: 'Metformin 500mg', genericName: 'Metformin HCl', category: 'Antidiabetics', manufacturer: 'Dr. Reddy\'s', batchNumber: 'BT-2024-003', quantity: 0, minimumStock: 80, purchasePrice: 28.00, sellingPrice: 55.00, manufacturingDate: past(120), expiryDate: future(400), supplier: suppliers[2]._id, description: 'Type 2 diabetes management' },
    { name: 'Atorvastatin 10mg', genericName: 'Atorvastatin', category: 'Cardiovascular', manufacturer: 'Lupin Ltd', batchNumber: 'BT-2024-004', quantity: 320, minimumStock: 60, purchasePrice: 65.00, sellingPrice: 120.00, manufacturingDate: past(60), expiryDate: future(60), supplier: suppliers[3]._id, description: 'Cholesterol lowering medication' },
    { name: 'Cetirizine 10mg', genericName: 'Cetirizine HCl', category: 'Antihistamines', manufacturer: 'Mankind Pharma', batchNumber: 'BT-2024-005', quantity: 175, minimumStock: 40, purchasePrice: 18.00, sellingPrice: 35.00, manufacturingDate: past(200), expiryDate: future(300), supplier: suppliers[0]._id, description: 'Antiallergic and antihistamine' },
    { name: 'Omeprazole 20mg', genericName: 'Omeprazole', category: 'Antacids', manufacturer: 'Zydus Cadila', batchNumber: 'BT-2024-006', quantity: 30, minimumStock: 50, purchasePrice: 35.00, sellingPrice: 68.00, manufacturingDate: past(150), expiryDate: future(45), supplier: suppliers[1]._id, description: 'Proton pump inhibitor for acid reflux' },
    { name: 'Azithromycin 250mg', genericName: 'Azithromycin', category: 'Antibiotics', manufacturer: 'Alkem Labs', batchNumber: 'BT-2024-007', quantity: 90, minimumStock: 30, purchasePrice: 72.00, sellingPrice: 140.00, manufacturingDate: past(45), expiryDate: past(5), supplier: suppliers[2]._id, description: 'Macrolide antibiotic' },
    { name: 'Vitamin D3 60000IU', genericName: 'Cholecalciferol', category: 'Vitamins & Supplements', manufacturer: 'Abbott India', batchNumber: 'BT-2024-008', quantity: 200, minimumStock: 50, purchasePrice: 85.00, sellingPrice: 160.00, manufacturingDate: past(30), expiryDate: future(700), supplier: suppliers[3]._id, description: 'Vitamin D deficiency supplement' },
    { name: 'Amlodipine 5mg', genericName: 'Amlodipine Besylate', category: 'Antihypertensives', manufacturer: 'Pfizer India', batchNumber: 'BT-2024-009', quantity: 12, minimumStock: 40, purchasePrice: 42.00, sellingPrice: 80.00, manufacturingDate: past(100), expiryDate: future(500), supplier: suppliers[0]._id, description: 'Calcium channel blocker for hypertension' },
    { name: 'Pantoprazole 40mg', genericName: 'Pantoprazole', category: 'Antacids', manufacturer: 'Torrent Pharma', batchNumber: 'BT-2024-010', quantity: 145, minimumStock: 35, purchasePrice: 30.00, sellingPrice: 58.00, manufacturingDate: past(80), expiryDate: future(400), supplier: suppliers[1]._id, description: 'Proton pump inhibitor' },
  ])
  console.log(`Created ${medicines.length} medicines`)

  // Sales
  const sale1 = await Sale.create({
    customer: { name: 'Arjun Verma', phone: '9811223344', email: 'arjun@email.com' },
    medicines: [
      { medicine: medicines[0]._id, quantity: 2, sellingPrice: 85.00 },
      { medicine: medicines[4]._id, quantity: 1, sellingPrice: 35.00 },
    ],
    totalAmount: 205.00,
    paymentStatus: 'Paid',
    date: new Date(),
  })

  const sale2 = await Sale.create({
    customer: { name: 'Meera Iyer', phone: '9822334455', email: 'meera@email.com' },
    medicines: [
      { medicine: medicines[1]._id, quantity: 3, sellingPrice: 25.00 },
      { medicine: medicines[9]._id, quantity: 2, sellingPrice: 58.00 },
    ],
    totalAmount: 191.00,
    paymentStatus: 'Paid',
    date: past(1),
  })

  const sale3 = await Sale.create({
    customer: { name: 'Suresh Babu', phone: '9833445566' },
    medicines: [
      { medicine: medicines[7]._id, quantity: 1, sellingPrice: 160.00 },
      { medicine: medicines[5]._id, quantity: 2, sellingPrice: 68.00 },
    ],
    totalAmount: 296.00,
    paymentStatus: 'Pending',
    date: past(3),
  })
  console.log('Created 3 sales')

  // Purchases
  await Purchase.create({
    supplier: suppliers[0]._id,
    medicines: [
      { medicine: medicines[0]._id, quantity: 100, purchasePrice: 45.00, batchNumber: 'BT-2024-001', expiryDate: future(365) },
      { medicine: medicines[4]._id, quantity: 50, purchasePrice: 18.00, batchNumber: 'BT-2024-005', expiryDate: future(300) },
    ],
    totalAmount: 5400.00,
    purchaseDate: past(10),
    paymentStatus: 'Paid',
  })

  await Purchase.create({
    supplier: suppliers[1]._id,
    medicines: [
      { medicine: medicines[1]._id, quantity: 200, purchasePrice: 12.00, batchNumber: 'BT-2024-002', expiryDate: future(540) },
      { medicine: medicines[5]._id, quantity: 80, purchasePrice: 35.00, batchNumber: 'BT-2024-006', expiryDate: future(45) },
    ],
    totalAmount: 5200.00,
    purchaseDate: past(20),
    paymentStatus: 'Paid',
  })
  console.log('Created 2 purchases')

  // Alerts
  await Alert.insertMany([
    { type: 'low_stock', medicine: medicines[1]._id, message: 'Paracetamol 500mg is running low. Current stock: 18 (Minimum: 100).', status: 'unread' },
    { type: 'low_stock', medicine: medicines[8]._id, message: 'Amlodipine 5mg is running low. Current stock: 12 (Minimum: 40).', status: 'unread' },
    { type: 'low_stock', medicine: medicines[5]._id, message: 'Omeprazole 20mg is running low. Current stock: 30 (Minimum: 50).', status: 'unread' },
    { type: 'out_of_stock', medicine: medicines[2]._id, message: 'Metformin 500mg is out of stock. Quantity: 0.', status: 'unread' },
    { type: 'expiry_soon', medicine: medicines[3]._id, message: 'Atorvastatin 10mg expires in 60 days on ' + future(60).toLocaleDateString() + '.', status: 'unread' },
    { type: 'expiry_soon', medicine: medicines[5]._id, message: 'Omeprazole 20mg expires in 45 days on ' + future(45).toLocaleDateString() + '.', status: 'unread' },
    { type: 'expired', medicine: medicines[6]._id, message: 'Azithromycin 250mg has expired on ' + past(5).toLocaleDateString() + '.', status: 'unread' },
  ])
  console.log('Created 7 alerts')

  console.log('\n✅ Seed complete!')
  console.log('Login: ayaan@gmail.com / 123456')
  process.exit(0)
}

seed().catch(err => { console.error(err); process.exit(1) })
