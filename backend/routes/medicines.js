const express = require('express');
const Medicine = require('../models/Medicine');
const Supplier = require('../models/Supplier');

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const medicines = await Medicine.find().populate('supplierId', 'supplierName companyName');
    res.json(medicines);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch medicines.' });
  }
});

// Get medicines that will expire within the next N days (default 30)
router.get('/expiring', async (req, res) => {
  try {
    const days = parseInt(req.query.days, 10) || 30;
    const now = new Date();
    const cutoff = new Date(now.getTime() + days * 24 * 60 * 60 * 1000);
    const medicines = await Medicine.find({ expiryDate: { $lte: cutoff } })
      .populate('supplierId', 'supplierName companyName')
      .sort({ expiryDate: 1 });
    res.json(medicines);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch expiring medicines.' });
  }
});

// Get medicines already expired
router.get('/expired', async (req, res) => {
  try {
    const now = new Date();
    const medicines = await Medicine.find({ expiryDate: { $lt: now } })
      .populate('supplierId', 'supplierName companyName')
      .sort({ expiryDate: -1 });
    res.json(medicines);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch expired medicines.' });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const medicine = await Medicine.findById(req.params.id).populate('supplierId', 'supplierName companyName');
    if (!medicine) return res.status(404).json({ error: 'Medicine not found.' });
    res.json(medicine);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch medicine.' });
  }
});

// Get medicines that will expire within the next N days (default 30)
router.get('/expiring', async (req, res) => {
  try {
    const days = parseInt(req.query.days, 10) || 30;
    const now = new Date();
    const cutoff = new Date(now.getTime() + days * 24 * 60 * 60 * 1000);
    const medicines = await Medicine.find({ expiryDate: { $lte: cutoff } })
      .populate('supplierId', 'supplierName companyName')
      .sort({ expiryDate: 1 });
    res.json(medicines);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch expiring medicines.' });
  }
});

// Get medicines already expired
router.get('/expired', async (req, res) => {
  try {
    const now = new Date();
    const medicines = await Medicine.find({ expiryDate: { $lt: now } })
      .populate('supplierId', 'supplierName companyName')
      .sort({ expiryDate: -1 });
    res.json(medicines);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch expired medicines.' });
  }
});

router.post('/', async (req, res) => {
  try {
    const medicine = new Medicine(req.body);
    await medicine.save();

    await Supplier.findByIdAndUpdate(req.body.supplierId, { $addToSet: { suppliedMedicines: medicine._id } });
    res.status(201).json(medicine);
  } catch (error) {
    res.status(400).json({ error: 'Failed to add medicine.', details: error.message });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const medicine = await Medicine.findByIdAndUpdate(
      req.params.id,
      { ...req.body, updatedAt: new Date() },
      { new: true, runValidators: true }
    );
    if (!medicine) return res.status(404).json({ error: 'Medicine not found.' });
    res.json(medicine);
  } catch (error) {
    res.status(400).json({ error: 'Failed to update medicine.', details: error.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const medicine = await Medicine.findByIdAndDelete(req.params.id);
    if (!medicine) return res.status(404).json({ error: 'Medicine not found.' });
    res.json({ message: 'Medicine deleted successfully.' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete medicine.' });
  }
});

module.exports = router;
