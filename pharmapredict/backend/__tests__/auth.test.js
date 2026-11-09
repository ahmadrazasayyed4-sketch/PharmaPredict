const request = require('supertest')
const mongoose = require('mongoose')

// Must be set before requiring app so authController returns resetToken in response
process.env.NODE_ENV = 'development'
process.env.JWT_SECRET = 'test_secret_key_123'
process.env.JWT_REFRESH_SECRET = 'test_refresh_secret_456'
process.env.CLIENT_URL = 'http://localhost:3000'

const app = require('../app')

const TEST_DB = process.env.MONGO_URI_TEST || 'mongodb://localhost:27017/pharmapredict_test'

beforeAll(async () => {
  await mongoose.connect(TEST_DB)
})

afterAll(async () => {
  await mongoose.connection.dropDatabase()
  await mongoose.connection.close()
})

describe('Auth — Register', () => {
  it('registers a new user', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name:     'Test User',
      email:    'test@example.com',
      password: 'Test@1234',
      phone:    '9800000000',
      role:     'pharmacist',
    })
    expect(res.statusCode).toBe(201)
    expect(res.body).toHaveProperty('token')
    expect(res.body.user.email).toBe('test@example.com')
    expect(res.body.user).not.toHaveProperty('password')
  })

  it('rejects duplicate email', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Dupe', email: 'test@example.com', password: 'Test@1234',
    })
    expect(res.statusCode).toBe(400)
    expect(res.body.message).toMatch(/already registered/i)
  })

  it('enforces password complexity', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Weak', email: 'weak@example.com', password: 'password',
    })
    expect(res.statusCode).toBe(400)
    expect(res.body.message).toMatch(/uppercase|digit|special/i)
  })
})

describe('Auth — Login', () => {
  it('logs in with correct credentials', async () => {
    const res = await request(app).post('/api/auth/login').send({
      email: 'test@example.com', password: 'Test@1234',
    })
    expect(res.statusCode).toBe(200)
    expect(res.body).toHaveProperty('token')
  })

  it('rejects wrong password', async () => {
    const res = await request(app).post('/api/auth/login').send({
      email: 'test@example.com', password: 'WrongPass!1',
    })
    expect(res.statusCode).toBe(401)
  })

  it('returns 401 for unknown email', async () => {
    const res = await request(app).post('/api/auth/login').send({
      email: 'nobody@example.com', password: 'Test@1234',
    })
    expect(res.statusCode).toBe(401)
  })
})

describe('Auth — Protected route', () => {
  it('rejects request without token', async () => {
    const res = await request(app).get('/api/auth/me')
    expect(res.statusCode).toBe(401)
  })

  it('returns user with valid token', async () => {
    const login = await request(app).post('/api/auth/login').send({
      email: 'test@example.com', password: 'Test@1234',
    })
    const token = login.body.token
    const res   = await request(app).get('/api/auth/me')
      .set('Authorization', `Bearer ${token}`)
    expect(res.statusCode).toBe(200)
    expect(res.body.user.email).toBe('test@example.com')
  })
})

describe('Auth — Forgot / Reset Password', () => {
  it('returns success even for unknown email (no enumeration)', async () => {
    const res = await request(app).post('/api/auth/forgot-password').send({ email: 'nobody@x.com' })
    expect(res.statusCode).toBe(200)
    expect(res.body.message).toMatch(/if that email/i)
  })

  it('sends reset token in dev mode', async () => {
    const res = await request(app).post('/api/auth/forgot-password').send({ email: 'test@example.com' })
    expect(res.statusCode).toBe(200)
    expect(res.body).toHaveProperty('resetToken')
  })

  it('resets password with valid token', async () => {
    const forgot = await request(app).post('/api/auth/forgot-password').send({ email: 'test@example.com' })
    const token  = forgot.body.resetToken

    const res = await request(app).post('/api/auth/reset-password').send({
      token, password: 'NewPass@999',
    })
    expect(res.statusCode).toBe(200)
    expect(res.body.message).toMatch(/reset successfully/i)
  })
})
