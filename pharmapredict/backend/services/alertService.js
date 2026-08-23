const Alert = require('../models/Alert')
const Medicine = require('../models/Medicine')

const getUnreadCount = async () => {
  return Alert.countDocuments({ status: 'unread' })
}

const getAlertSummary = async () => {
  const [lowStock, expirySoon, expired, outOfStock] = await Promise.all([
    Alert.countDocuments({ type: 'low_stock', status: 'unread' }),
    Alert.countDocuments({ type: 'expiry_soon', status: 'unread' }),
    Alert.countDocuments({ type: 'expired', status: 'unread' }),
    Alert.countDocuments({ type: 'out_of_stock', status: 'unread' }),
  ])
  return { lowStock, expirySoon, expired, outOfStock, total: lowStock + expirySoon + expired + outOfStock }
}

module.exports = { getUnreadCount, getAlertSummary }
