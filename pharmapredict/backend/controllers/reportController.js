const Medicine = require('../models/Medicine')
const Sale = require('../models/Sale')
const Purchase = require('../models/Purchase')
const Supplier = require('../models/Supplier')

const dateFilter = (dateFrom, dateTo, field = 'createdAt') => {
  const filter = {}
  if (dateFrom || dateTo) {
    filter[field] = {}
    if (dateFrom) filter[field].$gte = new Date(dateFrom)
    if (dateTo) filter[field].$lte = new Date(dateTo + 'T23:59:59')
  }
  return filter
}

exports.getSalesReport = async (req, res) => {
  try {
    const { dateFrom, dateTo } = req.query
    const filter = dateFilter(dateFrom, dateTo, 'date')
    const sales = await Sale.find(filter).populate('medicines.medicine', 'name category').sort({ date: -1 })
    const data = sales.map(s => ({
      invoiceNumber: s.invoiceNumber,
      customerName: s.customer?.name || 'Walk-in',
      customerPhone: s.customer?.phone || '',
      totalAmount: s.totalAmount,
      paymentStatus: s.paymentStatus,
      date: s.date?.toLocaleDateString(),
      items: s.medicines?.length || 0,
    }))
    res.json(data)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}

exports.getInventoryReport = async (req, res) => {
  try {
    const medicines = await Medicine.find().populate('supplier', 'name')
    const today = new Date()
    const data = medicines.map(m => {
      const expiry = new Date(m.expiryDate)
      const daysLeft = Math.ceil((expiry - today) / (1000 * 60 * 60 * 24))
      const status = m.quantity === 0 ? 'Out of Stock'
        : daysLeft <= 0 ? 'Expired'
        : daysLeft <= 90 ? 'Expiring Soon'
        : m.quantity <= m.minimumStock ? 'Low Stock'
        : 'In Stock'
      return {
        name: m.name,
        genericName: m.genericName || '',
        category: m.category,
        batchNumber: m.batchNumber,
        quantity: m.quantity,
        minimumStock: m.minimumStock,
        purchasePrice: m.purchasePrice,
        sellingPrice: m.sellingPrice,
        expiryDate: m.expiryDate?.toLocaleDateString(),
        supplier: m.supplier?.name || '',
        status,
      }
    })
    res.json(data)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}

exports.getExpiryReport = async (req, res) => {
  try {
    const medicines = await Medicine.find().populate('supplier', 'name')
    const today = new Date()
    const data = medicines
      .filter(m => new Date(m.expiryDate) <= new Date(today.getTime() + 180 * 24 * 60 * 60 * 1000))
      .sort((a, b) => new Date(a.expiryDate) - new Date(b.expiryDate))
      .map(m => {
        const expiry = new Date(m.expiryDate)
        const daysLeft = Math.ceil((expiry - today) / (1000 * 60 * 60 * 24))
        return {
          name: m.name,
          batchNumber: m.batchNumber,
          category: m.category,
          quantity: m.quantity,
          expiryDate: m.expiryDate?.toLocaleDateString(),
          daysToExpiry: daysLeft,
          status: daysLeft <= 0 ? 'Expired' : daysLeft <= 90 ? 'Expiring Soon' : 'Expiring',
          supplier: m.supplier?.name || '',
        }
      })
    res.json(data)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}

exports.getPurchasesReport = async (req, res) => {
  try {
    const { dateFrom, dateTo } = req.query
    const filter = dateFilter(dateFrom, dateTo, 'purchaseDate')
    const purchases = await Purchase.find(filter)
      .populate('supplier', 'name companyName')
      .populate('medicines.medicine', 'name')
      .sort({ purchaseDate: -1 })
    const data = purchases.map(p => ({
      purchaseId: p._id.toString().slice(-8).toUpperCase(),
      supplier: p.supplier?.name || '',
      company: p.supplier?.companyName || '',
      items: p.medicines?.length || 0,
      totalAmount: p.totalAmount,
      paymentStatus: p.paymentStatus,
      purchaseDate: p.purchaseDate?.toLocaleDateString(),
    }))
    res.json(data)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}

exports.getSuppliersReport = async (req, res) => {
  try {
    const suppliers = await Supplier.find().sort({ name: 1 })
    const data = await Promise.all(suppliers.map(async s => {
      const purchaseCount = await Purchase.countDocuments({ supplier: s._id })
      const totalPurchased = await Purchase.aggregate([
        { $match: { supplier: s._id } },
        { $group: { _id: null, total: { $sum: '$totalAmount' } } }
      ])
      return {
        name: s.name,
        companyName: s.companyName || '',
        email: s.email,
        phone: s.phone,
        gstNumber: s.gstNumber || '',
        totalPurchases: purchaseCount,
        totalValue: totalPurchased[0]?.total || 0,
      }
    }))
    res.json(data)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}

exports.getLowStockReport = async (req, res) => {
  try {
    const medicines = await Medicine.find({ $expr: { $lte: ['$quantity', '$minimumStock'] } }).populate('supplier', 'name')
    const data = medicines.map(m => ({
      name: m.name,
      category: m.category,
      batchNumber: m.batchNumber,
      currentQuantity: m.quantity,
      minimumStock: m.minimumStock,
      deficit: m.minimumStock - m.quantity,
      purchasePrice: m.purchasePrice,
      supplier: m.supplier?.name || '',
      status: m.quantity === 0 ? 'Out of Stock' : 'Low Stock',
    }))
    res.json(data)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}
