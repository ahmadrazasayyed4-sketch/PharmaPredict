const express = require('express');
const Sale = require('../models/Sale');
const Medicine = require('../models/Medicine');

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const sales = await Sale.find().populate('medicineId', 'medicineName batchNumber');
    res.json(sales);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch sales.' });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const sale = await Sale.findById(req.params.id).populate('medicineId', 'medicineName batchNumber');
    if (!sale) return res.status(404).json({ error: 'Sale not found.' });
    res.json(sale);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch sale.' });
  }
});

router.post('/', async (req, res) => {
  try {
    const { medicineId, quantity, unitPrice, customerName, paymentMethod } = req.body;
    const medicine = await Medicine.findById(medicineId);
    if (!medicine) return res.status(404).json({ error: 'Medicine not found.' });
    if (quantity > medicine.quantity) {
      return res.status(400).json({ error: 'Sold quantity exceeds available stock.' });
    }

    medicine.quantity -= quantity;
    await medicine.save();

    const sale = new Sale({
      medicineId,
      quantity,
      unitPrice,
      totalAmount: quantity * unitPrice,
      customerName,
      paymentMethod,
      saleDate: req.body.saleDate || new Date(),
    });
    await sale.save();

    res.status(201).json(sale);
  } catch (error) {
    res.status(400).json({ error: 'Failed to record sale.', details: error.message });
  }
});

module.exports = router;
