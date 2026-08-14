const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config();

const Medicine = require('../models/Medicine');
const Sale = require('../models/Sale');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/pharmapredict';

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

async function seedSales(totalSales = 200) {
  await mongoose.connect(MONGODB_URI, { useNewUrlParser: true, useUnifiedTopology: true });
  console.log('Connected to MongoDB for sales seeding');

  const medicines = await Medicine.find().lean();
  if (!medicines || medicines.length === 0) {
    console.error('No medicines found. Seed medicines first.');
    process.exit(1);
  }

  let created = 0;
  for (let i = 0; i < totalSales; i++) {
    // pick a random medicine that has at least 1 qty
    const available = medicines.filter((m) => m.quantity > 0);
    if (available.length === 0) break;
    const med = available[randomInt(0, available.length - 1)];
    const qty = Math.min(randomInt(1, 5), med.quantity);

    // create sale
    const sale = new Sale({
      medicineId: med._id,
      quantity: qty,
      unitPrice: med.unitPrice || 0,
      totalAmount: qty * (med.unitPrice || 0),
      customerName: `Customer ${randomInt(1, 200)}`,
      paymentMethod: ['Cash','Card','UPI'][randomInt(0,2)],
      saleDate: new Date(Date.now() - randomInt(0, 60) * 24 * 60 * 60 * 1000)
    });
    await sale.save();

    // decrement medicine quantity
    await Medicine.findByIdAndUpdate(med._id, { $inc: { quantity: -qty } });

    // update local array quantity so we don't pick impossible qty next iterations
    const idx = medicines.findIndex((m) => String(m._id) === String(med._id));
    if (idx !== -1) medicines[idx].quantity -= qty;

    created++;
    if (created % 50 === 0) console.log(`Created ${created} sales`);
  }

  console.log(`Sales seeding complete: ${created} sales created`);
  mongoose.disconnect();
}

seedSales().catch((err) => {
  console.error('Sales seeding error:', err);
  process.exit(1);
});
