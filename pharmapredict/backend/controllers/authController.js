const jwt = require('jsonwebtoken')
const crypto = require('crypto')
const bcrypt = require('bcryptjs')
const User = require('../models/User')
const AuditLog = require('../models/AuditLog')

// ── Token generators ──────────────────────────────────────────────────────────
const generateAccessToken = (id) =>
  jwt.sign({ id, type: 'access' }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_ACCESS_EXPIRES || '15m',
  })

const generateRefreshToken = (id) =>
  jwt.sign({ id, type: 'refresh' }, process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_REFRESH_EXPIRES || '7d',
  })

// Password complexity: min 8, 1 uppercase, 1 digit, 1 special char
const PASSWORD_REGEX = /^(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]).{8,}$/

// ── REGISTER ──────────────────────────────────────────────────────────────────
exports.register = async (req, res) => {
  try {
    const { name, email, phone, password, role } = req.body

    if (!name || !email || !password)
      return res.status(400).json({ message: 'Name, email and password are required' })

    if (!PASSWORD_REGEX.test(password))
      return res.status(400).json({
        message: 'Password must be at least 8 characters with 1 uppercase, 1 number, and 1 special character',
      })

    const exists = await User.findOne({ email })
    if (exists) return res.status(400).json({ message: 'Email already registered' })

    const user = await User.create({ name, email, phone, password, role })

    const accessToken  = generateAccessToken(user._id)
    const refreshTok   = generateRefreshToken(user._id)

    // Store hashed refresh token
    user.refreshToken = crypto.createHash('sha256').update(refreshTok).digest('hex')
    await user.save({ validateBeforeSave: false })

    // Set refresh token in httpOnly cookie
    res.cookie('refreshToken', refreshTok, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: process.env.NODE_ENV === 'production' ? 'None' : 'Lax',
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    })

    await AuditLog.create({ userId: user._id, action: 'REGISTER', entity: 'User', entityId: user._id })

    res.status(201).json({ token: accessToken, user })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}

// ── LOGIN ─────────────────────────────────────────────────────────────────────
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body
    if (!email || !password)
      return res.status(400).json({ message: 'Email and password are required' })

    const user = await User.findOne({ email }).select('+password +loginAttempts +lockUntil +isActive')
    if (!user) return res.status(401).json({ message: 'Invalid email or password' })

    // Check if account is active
    if (user.isActive === false)
      return res.status(403).json({ message: 'Account is deactivated. Contact admin.' })

    // Check account lockout
    if (user.isLocked) {
      const remaining = Math.ceil((user.lockUntil - Date.now()) / 60000)
      return res.status(423).json({
        message: `Account locked due to too many failed attempts. Try again in ${remaining} minute(s).`,
      })
    }

    const isMatch = await user.matchPassword(password)
    if (!isMatch) {
      await user.incLoginAttempts()
      const attemptsLeft = Math.max(0, 5 - (user.loginAttempts + 1))
      return res.status(401).json({
        message: attemptsLeft > 0
          ? `Invalid email or password. ${attemptsLeft} attempt(s) remaining.`
          : 'Account locked for 15 minutes due to too many failed attempts.',
      })
    }

    // Successful login — reset attempts
    await user.resetLoginAttempts()

    const safeUser      = await User.findById(user._id)
    const accessToken   = generateAccessToken(user._id)
    const refreshTok    = generateRefreshToken(user._id)

    // Store hashed refresh token
    await User.findByIdAndUpdate(user._id, {
      refreshToken: crypto.createHash('sha256').update(refreshTok).digest('hex'),
    })

    res.cookie('refreshToken', refreshTok, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: process.env.NODE_ENV === 'production' ? 'None' : 'Lax',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    })

    await AuditLog.create({ userId: user._id, action: 'LOGIN', entity: 'User', entityId: user._id })

    res.json({ token: accessToken, user: safeUser })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}

// ── REFRESH TOKEN ─────────────────────────────────────────────────────────────
exports.refreshToken = async (req, res) => {
  try {
    const token = req.cookies?.refreshToken
    if (!token) return res.status(401).json({ message: 'No refresh token' })

    const decoded = jwt.verify(
      token,
      process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET
    )
    if (decoded.type !== 'refresh') return res.status(401).json({ message: 'Invalid token type' })

    const hashedToken = crypto.createHash('sha256').update(token).digest('hex')
    const user = await User.findOne({ _id: decoded.id, refreshToken: hashedToken })
    if (!user) return res.status(401).json({ message: 'Invalid or expired refresh token' })

    // Rotate — issue new access + refresh
    const newAccessToken  = generateAccessToken(user._id)
    const newRefreshToken = generateRefreshToken(user._id)

    await User.findByIdAndUpdate(user._id, {
      refreshToken: crypto.createHash('sha256').update(newRefreshToken).digest('hex'),
    })

    res.cookie('refreshToken', newRefreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: process.env.NODE_ENV === 'production' ? 'None' : 'Lax',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    })

    res.json({ token: newAccessToken })
  } catch (err) {
    res.status(401).json({ message: 'Refresh token invalid or expired' })
  }
}

// ── LOGOUT ────────────────────────────────────────────────────────────────────
exports.logout = async (req, res) => {
  await User.findByIdAndUpdate(req.user._id, { refreshToken: null })
  res.clearCookie('refreshToken', { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: process.env.NODE_ENV === 'production' ? 'None' : 'Lax' })
  res.json({ message: 'Logged out successfully' })
}

// ── FORGOT PASSWORD ───────────────────────────────────────────────────────────
exports.forgotPassword = async (req, res) => {
  try {
    const { email } = req.body
    if (!email) return res.status(400).json({ message: 'Email is required' })

    const user = await User.findOne({ email })
    // Always return success to prevent email enumeration
    if (!user) return res.json({ message: 'If that email exists, a reset link has been sent.' })

    // Generate plain token — store its hash in DB
    const resetToken  = crypto.randomBytes(32).toString('hex')
    const hashedToken = crypto.createHash('sha256').update(resetToken).digest('hex')

    user.resetPasswordToken   = hashedToken
    user.resetPasswordExpires = new Date(Date.now() + 30 * 60 * 1000) // 30 min
    await user.save({ validateBeforeSave: false })

    // In production, send email here. For now, return token in dev mode.
    const resetUrl = `${process.env.CLIENT_URL}/reset-password/${resetToken}`

    console.log(`\n🔑 PASSWORD RESET LINK (dev only):\n${resetUrl}\n`)

    res.json({
      message: 'If that email exists, a reset link has been sent.',
      // Only expose in development for testing
      ...(process.env.NODE_ENV === 'development' && { resetToken, resetUrl }),
    })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}

// ── RESET PASSWORD ────────────────────────────────────────────────────────────
exports.resetPassword = async (req, res) => {
  try {
    const { token, password } = req.body
    if (!token || !password) return res.status(400).json({ message: 'Token and password are required' })

    if (!PASSWORD_REGEX.test(password))
      return res.status(400).json({
        message: 'Password must be at least 8 characters with 1 uppercase, 1 number, and 1 special character',
      })

    const hashedToken = crypto.createHash('sha256').update(token).digest('hex')
    const user = await User.findOne({
      resetPasswordToken:   hashedToken,
      resetPasswordExpires: { $gt: Date.now() },
    })

    if (!user) return res.status(400).json({ message: 'Invalid or expired reset token' })

    user.password             = password
    user.resetPasswordToken   = undefined
    user.resetPasswordExpires = undefined
    user.loginAttempts        = 0
    user.lockUntil            = undefined
    await user.save()

    await AuditLog.create({
      userId: user._id,
      action: 'PASSWORD_RESET',
      entity: 'User',
      entityId: user._id,
    })

    res.json({ message: 'Password reset successfully. Please log in.' })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}

// ── GET ME ────────────────────────────────────────────────────────────────────
exports.getMe = (req, res) => res.json({ user: req.user })

// ── UPDATE PROFILE ────────────────────────────────────────────────────────────
exports.updateProfile = async (req, res) => {
  try {
    const { name, email, phone } = req.body
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { name, email, phone },
      { new: true, runValidators: true }
    )
    await AuditLog.create({
      userId: req.user._id,
      action: 'UPDATE',
      entity: 'User',
      entityId: req.user._id,
      newValue: { name, email, phone },
    })
    res.json({ user })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}

// ── CHANGE PASSWORD ───────────────────────────────────────────────────────────
exports.changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body

    if (!PASSWORD_REGEX.test(newPassword))
      return res.status(400).json({
        message: 'Password must be at least 8 characters with 1 uppercase, 1 number, and 1 special character',
      })

    const user = await User.findById(req.user._id).select('+password')
    const isMatch = await user.matchPassword(currentPassword)
    if (!isMatch) return res.status(400).json({ message: 'Current password is incorrect' })

    user.password = newPassword
    await user.save()

    res.json({ message: 'Password updated successfully' })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}
