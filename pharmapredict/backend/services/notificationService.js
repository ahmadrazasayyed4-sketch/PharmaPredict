/**
 * Notification Service — stub implementation
 *
 * To enable real email: install nodemailer and configure SMTP in .env
 *   SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, EMAIL_FROM
 *
 * To enable SMS: install twilio and configure in .env
 *   TWILIO_SID, TWILIO_AUTH_TOKEN, TWILIO_FROM_NUMBER
 */

/**
 * Send email notification (stub — logs to console in dev)
 * @param {string} to - recipient email
 * @param {string} subject
 * @param {string} text - plain text body
 */
const sendEmail = async ({ to, subject, text }) => {
  if (process.env.NODE_ENV === 'development') {
    console.log(`\n📧 EMAIL NOTIFICATION (stub)`)
    console.log(`   To:      ${to}`)
    console.log(`   Subject: ${subject}`)
    console.log(`   Body:    ${text}\n`)
    return { sent: false, reason: 'stub' }
  }

  // ── Plug in nodemailer here ────────────────────────────────────────────────
  // const nodemailer = require('nodemailer')
  // const transporter = nodemailer.createTransport({
  //   host: process.env.SMTP_HOST,
  //   port: process.env.SMTP_PORT,
  //   auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
  // })
  // await transporter.sendMail({ from: process.env.EMAIL_FROM, to, subject, text })
  // return { sent: true }

  return { sent: false, reason: 'email not configured' }
}

/**
 * Send SMS notification (stub)
 * @param {string} to - phone number in E.164 format
 * @param {string} body - message text
 */
const sendSMS = async ({ to, body }) => {
  if (process.env.NODE_ENV === 'development') {
    console.log(`\n📱 SMS NOTIFICATION (stub)`)
    console.log(`   To:   ${to}`)
    console.log(`   Body: ${body}\n`)
    return { sent: false, reason: 'stub' }
  }

  // ── Plug in Twilio here ───────────────────────────────────────────────────
  // const twilio = require('twilio')
  // const client = twilio(process.env.TWILIO_SID, process.env.TWILIO_AUTH_TOKEN)
  // await client.messages.create({ from: process.env.TWILIO_FROM_NUMBER, to, body })
  // return { sent: true }

  return { sent: false, reason: 'SMS not configured' }
}

/**
 * Notify about low-stock / expiry alert
 * Called from inventoryService.checkAndGenerateAlerts()
 */
const notifyAlert = async (type, medicineName, details) => {
  const subjects = {
    low_stock:    `⚠️ Low Stock Alert: ${medicineName}`,
    out_of_stock: `🚨 Out of Stock: ${medicineName}`,
    expiry_soon:  `📅 Expiry Warning: ${medicineName}`,
    expired:      `❌ Expired Medicine: ${medicineName}`,
  }
  const subject = subjects[type] || `Alert: ${medicineName}`
  const text    = `PharmaPredict Alert\n\n${details}\n\nPlease take action immediately.`

  const adminEmail = process.env.ADMIN_EMAIL
  if (adminEmail) await sendEmail({ to: adminEmail, subject, text })

  const adminPhone = process.env.ADMIN_PHONE
  if (adminPhone) await sendSMS({ to: adminPhone, body: `${subject}\n${details}` })
}

module.exports = { sendEmail, sendSMS, notifyAlert }
