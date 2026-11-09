const mongoose = require('mongoose')

const auditLogSchema = new mongoose.Schema({
  userId:   { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  action:   { type: String, required: true }, // CREATE, UPDATE, DELETE, LOGIN, etc.
  entity:   { type: String, required: true }, // Medicine, Sale, User, etc.
  entityId: { type: mongoose.Schema.Types.ObjectId },
  oldValue: { type: mongoose.Schema.Types.Mixed },
  newValue: { type: mongoose.Schema.Types.Mixed },
  ip:       { type: String },
}, { timestamps: true })

auditLogSchema.index({ userId: 1, createdAt: -1 })
auditLogSchema.index({ entity: 1, entityId: 1 })

module.exports = mongoose.model('AuditLog', auditLogSchema)
