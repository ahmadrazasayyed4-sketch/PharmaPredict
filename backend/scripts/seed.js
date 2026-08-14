const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config();

const Medicine = require('../models/Medicine');
const Supplier = require('../models/Supplier');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/pharmapredict';

const medicinePrefixes = ['Para', 'Amo', 'Cipro', 'Metro', 'Cetri', 'Aspi', 'Ibup', 'Lora', 'Dolo', 'Zinc', 'Multi', 'Cardio', 'Gluco', 'Aller', 'Vita', 'Immun', 'Antib', 'Probi', 'Derm', 'Otic'];
const medicineSuffixes = ['mol', 'cin', 'line', 'zon', 'zol', 'dex', 'fen', 'pril', 'sone', 'tab', 'cap', 'syr', 'gel', 'cream', 'spray'];
const genericNames = ['Paracetamol', 'Amoxicillin', 'Ciprofloxacin', 'Metronidazole', 'Cetirizine', 'Aspirin', 'Ibuprofen', 'Loratadine', 'Dolo 650', 'Zincovit', 'Multivitamin', 'Atorvastatin', 'Metformin', 'Omeprazole', 'Levocetirizine', 'Probiotic', 'Clotrimazole', 'Hydrocortisone', 'Saline', 'Neomycin'];
const categories = ['Analgesic', 'Antibiotic', 'Antipyretic', 'Antihistamine', 'Antacid', 'Cardiac', 'Antidiabetic', 'Dermatology', 'ENT', 'Gastro', 'Supplements', 'Respiratory'];

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomFrom(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function randomExpiry() {
  // some expired, many future within 1-36 months
  const months = randomInt(-6, 36);
  const d = new Date();
  d.setMonth(d.getMonth() + months);
  return d;
}

async function seed() {
  await mongoose.connect(MONGODB_URI, { useNewUrlParser: true, useUnifiedTopology: true });
  console.log('Connected to MongoDB for seeding');

  // optional: clear existing collections (comment/uncomment as needed)
  // await Medicine.deleteMany({});
  // await Supplier.deleteMany({});

  // create suppliers
  const suppliers = [];
  for (let i = 1; i <= 12; i++) {
    const sup = new Supplier({
      supplierName: `Supplier ${i}`,
      companyName: `Health Supplies Co. ${i}`,
      phone: `+1-555-${1000 + i}`,
      email: `supplier${i}@pharmasupplies.com`,
      address: `${i} Medical Park, City`,
      gstNumber: `GST${1000 + i}`
    });
    await sup.save();
    suppliers.push(sup);
  }
  console.log(`Created ${suppliers.length} suppliers`);

  const total = 500;
  const medicines = [];

  for (let i = 1; i <= total; i++) {
    const prefix = randomFrom(medicinePrefixes);
    const suffix = randomFrom(medicineSuffixes);
    const name = `${prefix}${suffix} ${i}`;
    const generic = randomFrom(genericNames);
    const category = randomFrom(categories);
    const batch = `${generic.slice(0,3).toUpperCase()}${randomInt(100,999)}`;
    const qty = randomInt(0, 500);
    const minStock = randomInt(5, 50);
    const price = parseFloat((Math.random() * 100).toFixed(2));
    const expiry = randomExpiry();
    const supplier = randomFrom(suppliers);

    const med = new Medicine({
      medicineName: name,
      genericName: generic,
      category,
      batchNumber: batch,
      quantity: qty,
      minimumStock: minStock,
      unitPrice: price,
      expiryDate: expiry,
      supplierId: supplier._id,
      description: `${generic} formulation for ${category.toLowerCase()} care.`
    });

    await med.save();
    medicines.push(med);

    // link to supplier
    if (!supplier.suppliedMedicines.includes(med._id)) {
      supplier.suppliedMedicines.push(med._id);
      await supplier.save();
    }

    if (i % 50 === 0) console.log(`Created ${i} medicines`);
  }

  console.log(`Seeding complete: ${medicines.length} medicines created`);
  mongoose.disconnect();
}

seed().catch((err) => {
  console.error('Seeding error:', err);
  process.exit(1);
});
