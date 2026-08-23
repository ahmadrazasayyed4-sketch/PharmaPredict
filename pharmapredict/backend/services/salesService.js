const Medicine = require('../models/Medicine')

/**
 * Validate sale items before processing:
 * - Check medicine exists
 * - Check sufficient stock
 * - Check medicine is not expired
 */
const validateSaleItems = async (items) => {
  const errors = []

  for (const item of items) {
    const medicine = await Medicine.findById(item.medicine)
    if (!medicine) {
      errors.push(`Medicine with ID ${item.medicine} not found`)
      continue
    }

    const today = new Date()
    if (new Date(medicine.expiryDate) <= today) {
      errors.push(`${medicine.name} is expired and cannot be sold`)
      continue
    }

    if (medicine.quantity < item.quantity) {
      errors.push(`Insufficient stock for ${medicine.name}. Available: ${medicine.quantity}, Requested: ${item.quantity}`)
    }
  }

  return errors
}

/**
 * Deduct stock after successful sale
 */
const deductStock = async (items) => {
  for (const item of items) {
    await Medicine.findByIdAndUpdate(
      item.medicine,
      { $inc: { quantity: -item.quantity } },
      { new: true }
    )
  }
}

module.exports = { validateSaleItems, deductStock }
