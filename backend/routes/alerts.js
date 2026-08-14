const express = require('express');
const Alert = require('../models/Alert');

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const alerts = await Alert.find().populate('medicineId', 'medicineName batchNumber');
    res.json(alerts);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch alerts.' });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const alert = await Alert.findByIdAndUpdate(
      req.params.id,
      { ...req.body },
      { new: true, runValidators: true }
    );
    if (!alert) return res.status(404).json({ error: 'Alert not found.' });
    res.json(alert);
  } catch (error) {
    res.status(400).json({ error: 'Failed to update alert.', details: error.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const alert = await Alert.findByIdAndDelete(req.params.id);
    if (!alert) return res.status(404).json({ error: 'Alert not found.' });
    res.json({ message: 'Alert deleted successfully.' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete alert.' });
  }
});

module.exports = router;
