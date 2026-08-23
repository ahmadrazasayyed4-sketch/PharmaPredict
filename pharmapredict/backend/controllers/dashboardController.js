const Medicine = require('../models/Medicine')
const Supplier = require('../models/Supplier')
const Sale = require('../models/Sale')
const Alert = require('../models/Alert')

exports.getStats = async (req, res) => {
  try {
    const today = new Date()
    const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate())
    const monthStart = new Date(today.getFullYear(), today.getMonth(), 1)
    const soonDate = new Date(today.getTime() + 90 * 24 * 60 * 60 * 1000)

    // Parallel queries for performance
    const [
      totalMedicines,
      stockResult,
      suppliers,
      todaySalesResult,
      monthlySalesResult,
      outOfStock,
    ] = await Promise.all([
      Medicine.countDocuments(),
      Medicine.aggregate([{ $group: { _id: null, total: { $sum: '$quantity' } } }]),
      Supplier.countDocuments(),
      Sale.aggregate([{ $match: { date: { $gte: todayStart } } }, { $group: { _id: null, total: { $sum: '$totalAmount' } } }]),
      Sale.aggregate([{ $match: { date: { $gte: monthStart } } }, { $group: { _id: null, total: { $sum: '$totalAmount' } } }]),
      Medicine.countDocuments({ quantity: 0 }),
    ])

    // Low stock
    const allMeds = await Medicine.find({}, 'quantity minimumStock expiryDate')
    const lowStock = allMeds.filter(m => m.quantity > 0 && m.quantity <= m.minimumStock).length
    const expiring = allMeds.filter(m => {
      const exp = new Date(m.expiryDate)
      return exp > today && exp <= soonDate
    }).length

    // Sales chart (last 7 months)
    const salesChart = await getMonthlySalesChart(7)

    // Stock by category
    const stockByCategory = await Medicine.aggregate([
      { $group: { _id: '$category', total: { $sum: '$quantity' } } },
      { $sort: { total: -1 } },
      { $limit: 6 },
    ])

    // Category count
    const categoryCount = await Medicine.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 5 },
    ])

    // Expiry status
    const expiryActive = allMeds.filter(m => new Date(m.expiryDate) > soonDate).length
    const expirySoon = allMeds.filter(m => { const e = new Date(m.expiryDate); return e > today && e <= soonDate }).length
    const expired = allMeds.filter(m => new Date(m.expiryDate) <= today).length

    // Recent sales
    const recentSales = await Sale.find()
      .populate('medicines.medicine', 'name')
      .sort({ date: -1 })
      .limit(5)

    res.json({
      totalMedicines,
      totalStock: stockResult[0]?.total || 0,
      lowStock,
      expiringMedicines: expiring,
      outOfStock,
      totalSuppliers: suppliers,
      todaySales: todaySalesResult[0]?.total || 0,
      monthlySales: monthlySalesResult[0]?.total || 0,
      recentSales,
      salesChart,
      stockChart: {
        labels: stockByCategory.map(c => c._id || 'Other'),
        data: stockByCategory.map(c => c.total),
      },
      categoryChart: {
        labels: categoryCount.map(c => c._id || 'Other'),
        data: categoryCount.map(c => c.count),
      },
      expiryChart: {
        labels: ['Active', 'Expiring Soon', 'Expired'],
        data: [expiryActive, expirySoon, expired],
      },
    })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}

async function getMonthlySalesChart(months) {
  const result = []
  const labels = []
  const data = []
  const now = new Date()

  for (let i = months - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
    const start = new Date(d.getFullYear(), d.getMonth(), 1)
    const end = new Date(d.getFullYear(), d.getMonth() + 1, 0, 23, 59, 59)
    labels.push(d.toLocaleString('default', { month: 'short' }))
    const agg = await Sale.aggregate([
      { $match: { date: { $gte: start, $lte: end } } },
      { $group: { _id: null, total: { $sum: '$totalAmount' } } },
    ])
    data.push(agg[0]?.total || 0)
  }

  return { labels, data }
}
