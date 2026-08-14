const express = require('express');
const Medicine = require('../models/Medicine');
const Sale = require('../models/Sale');

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const now = new Date();

    const totalMedicines = await Medicine.countDocuments();

    const totalStockAgg = await Medicine.aggregate([
      { $group: { _id: null, total: { $sum: '$quantity' } } },
    ]);
    const totalStockItems = totalStockAgg[0]?.total || 0;

    const outOfStockCount = await Medicine.countDocuments({ quantity: 0 });
    const lowStockCount = await Medicine.countDocuments({ $expr: { $and: [ { $gt: ["$quantity", 0] }, { $lte: ["$quantity", "$minimumStock"] } ] } });
    const inStockCount = await Medicine.countDocuments({ $expr: { $gt: ["$quantity", "$minimumStock"] } });

    const expiredCount = await Medicine.countDocuments({ expiryDate: { $lt: now } });

    const in30 = new Date(); in30.setDate(now.getDate() + 30);
    const in60 = new Date(); in60.setDate(now.getDate() + 60);
    const in90 = new Date(); in90.setDate(now.getDate() + 90);

    const expiring30 = await Medicine.countDocuments({ expiryDate: { $gte: now, $lte: in30 } });
    const expiring60 = await Medicine.countDocuments({ expiryDate: { $gt: in30, $lte: in60 } });
    const expiring90 = await Medicine.countDocuments({ expiryDate: { $gt: in60, $lte: in90 } });
    const safeCount = await Medicine.countDocuments({ expiryDate: { $gt: in90 } });

    // Monthly sales - last 6 months series
    const months = [];
    const series = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const month = d.getMonth();
      const year = d.getFullYear();
      months.push(d.toLocaleString('default', { month: 'short' }));

      const start = new Date(year, month, 1);
      const end = new Date(year, month + 1, 1);

      const agg = await Sale.aggregate([
        { $match: { saleDate: { $gte: start, $lt: end } } },
        { $group: { _id: null, total: { $sum: '$totalAmount' } } },
      ]);
      series.push(agg[0]?.total || 0);
    }

    // monthly total (last 30 days)
    const last30 = new Date(); last30.setDate(now.getDate() - 30);
    const monthlyAgg = await Sale.aggregate([
      { $match: { saleDate: { $gte: last30, $lte: now } } },
      { $group: { _id: null, total: { $sum: '$totalAmount' } } },
    ]);
    const monthlyTotal = monthlyAgg[0]?.total || 0;

    res.json({
      totalMedicines,
      totalStockItems,
      outOfStockCount,
      lowStockCount,
      inStockCount,
      expiredCount,
      expiring30,
      expiring60,
      expiring90,
      safeCount,
      monthlyTotal,
      monthlySalesSeries: { labels: months, data: series }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch dashboard stats.' });
  }
});

module.exports = router;
