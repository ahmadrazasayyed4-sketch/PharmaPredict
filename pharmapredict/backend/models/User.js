const mongoose = require('mongoose')
const bcrypt = require('bcryptjs')

const userSchema = new mongoose.Schema({
  name:     { type: String, required: true, trim: true },
  email:    { type: String, required: true, unique: true, lowercase: true, trim: true },
  phone:    { type: String, trim: true },
  password: { type: String, required: true, minlength: 8 },
  role:     { type: String, enum: ['admin', 'pharmacist', 'manager', 'staff'], default: 'pharmacist' },
  isActive: { type: Boolean, default: true },

  // Account lockout fields
  loginAttempts:  { type: Number, default: 0 },
  lockUntil:      { type: Date },

  // Password reset fields
  resetPasswordToken:   { type: String },
  resetPasswordExpires: { type: Date },

  // Refresh token (hashed)
  refreshToken: { type: String },
}, { timestamps: true })

// ── Password hashing ──────────────────────────────────────────────────────
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next()
  const salt = await bcrypt.genSalt(12)
  this.password = await bcrypt.hash(this.password, salt)
  next()
})

// ── Password comparison ───────────────────────────────────────────────────
userSchema.methods.matchPassword = async function(enteredPassword) {
  return bcrypt.compare(enteredPassword, this.password)
}

// ── Check if account is currently locked ─────────────────────────────────
userSchema.virtual('isLocked').get(function() {
  return !!(this.lockUntil && this.lockUntil > Date.now())
})

// ── Increment failed login attempts; lock after 5 failures for 15 min ────
userSchema.methods.incLoginAttempts = async function() {
  // If previous lock has expired, reset counter
  if (this.lockUntil && this.lockUntil < Date.now()) {
    return this.updateOne({ $set: { loginAttempts: 1 }, $unset: { lockUntil: 1 } })
  }
  const updates = { $inc: { loginAttempts: 1 } }
  if (this.loginAttempts + 1 >= 5 && !this.isLocked) {
    updates.$set = { lockUntil: new Date(Date.now() + 15 * 60 * 1000) } // 15 min
  }
  return this.updateOne(updates)
}

// ── Reset login attempts on successful login ──────────────────────────────
userSchema.methods.resetLoginAttempts = function() {
  return this.updateOne({ $set: { loginAttempts: 0 }, $unset: { lockUntil: 1 } })
}

// ── Never expose sensitive fields ─────────────────────────────────────────
userSchema.methods.toJSON = function() {
  const obj = this.toObject()
  delete obj.password
  delete obj.resetPasswordToken
  delete obj.resetPasswordExpires
  delete obj.refreshToken
  delete obj.loginAttempts
  delete obj.lockUntil
  return obj
}

module.exports = mongoose.model('User', userSchema)
