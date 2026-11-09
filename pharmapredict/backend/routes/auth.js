const express = require('express')
const {
  register, login, getMe, updateProfile, changePassword,
  forgotPassword, resetPassword, refreshToken, logout,
} = require('../controllers/authController')
const { protect } = require('../middleware/auth')

/**
 * Auth router factory — accepts authLimiter so server.js can inject it.
 * Sensitive routes (login / register / forgot-password) are rate-limited.
 */
module.exports = (authLimiter) => {
  const router = express.Router()

  // Public — rate limited
  router.post('/register',        authLimiter, register)
  router.post('/login',           authLimiter, login)
  router.post('/forgot-password', authLimiter, forgotPassword)
  router.post('/reset-password',              resetPassword)
  router.post('/refresh',                     refreshToken)

  // Protected
  router.get ('/me',       protect, getMe)
  router.put ('/profile',  protect, updateProfile)
  router.put ('/password', protect, changePassword)
  router.post('/logout',   protect, logout)

  return router
}
