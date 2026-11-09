const Medicine = require('../models/Medicine')
const Alert    = require('../models/Alert')
const { notifyAlert } = require('./notificationService')

/**
 * Check all medicines and generate/update alerts for:
 * - Low stock (qty <= minimumStock)
 * - Expiring soon (within 90 days)
 * - Expired
 * - Out of stock (qty === 0)
 */
const checkAndGenerateAlerts = async () => {
  const medicines = await Medicine.find()
  const today = new Date()
  const soonDate = new Date(today.getTime() + 90 * 24 * 60 * 60 * 1000)

  for (const med of medicines) {
    const expiry = new Date(med.expiryDate)

    // Out of stock
    if (med.quantity === 0) {
      await upsertAlert('out_of_stock', med._id, `${med.name} is out of stock.`)
      continue
    }

    // Expired
    if (expiry <= today) {
      await upsertAlert('expired', med._id, `${med.name} (Batch: ${med.batchNumber}) has expired on ${expiry.toLocaleDateString()}.`)
      continue
    }

    // Expiring soon
    if (expiry <= soonDate) {
      const daysLeft = Math.ceil((expiry - today) / (1000 * 60 * 60 * 24))
      await upsertAlert('expiry_soon', med._id, `${med.name} (Batch: ${med.batchNumber}) expires in ${daysLeft} day(s) on ${expiry.toLocaleDateString()}.`)
    }

    // Low stock
    if (med.quantity <= med.minimumStock) {
      await upsertAlert('low_stock', med._id, `${med.name} is running low. Current stock: ${med.quantity} (Minimum: ${med.minimumStock}).`)
    }
  }
}

const upsertAlert = async (type, medicineId, message) => {
  const existing = await Alert.findOne({ type, medicine: medicineId })
  // Only notify on newly created alerts (not updates to existing ones)
  if (!existing) {
    notifyAlert(type, medicineId.toString(), message).catch(() => {})
  }
  await Alert.findOneAndUpdate(
    { type, medicine: medicineId },
    { type, medicine: medicineId, message, status: 'unread' },
    { upsert: true, new: true }
  )
}

const getStockStatus = (medicine) => {
  const today = new Date()
  const expiry = new Date(medicine.expiryDate)
  const daysLeft = Math.ceil((expiry - today) / (1000 * 60 * 60 * 24))

  if (medicine.quantity === 0) return 'Out of Stock'
  if (daysLeft <= 0) return 'Expired'
  if (daysLeft <= 90) return 'Expiring Soon'
  if (medicine.quantity <= medicine.minimumStock) return 'Low Stock'
  return 'In Stock'
}

module.exports = { checkAndGenerateAlerts, getStockStatus }
