import axios from 'axios'

const BASE_URL = import.meta.env.VITE_API_URL || '/api'

const api = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
  withCredentials: true,  // send httpOnly refresh-token cookie
})

// ── Request interceptor — attach access token ─────────────────────────────
api.interceptors.request.use(config => {
  const token = localStorage.getItem('pharma_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// ── Response interceptor — auto-refresh on 401 ───────────────────────────
let isRefreshing = false
let failedQueue  = []

const processQueue = (error, token = null) => {
  failedQueue.forEach(p => error ? p.reject(error) : p.resolve(token))
  failedQueue = []
}

api.interceptors.response.use(
  response => response,
  async error => {
    const originalRequest = error.config

    if (error.response?.status === 401 && !originalRequest._retry) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject })
        }).then(token => {
          originalRequest.headers.Authorization = `Bearer ${token}`
          return api(originalRequest)
        })
      }

      originalRequest._retry = true
      isRefreshing = true

      try {
        const res = await api.post('/auth/refresh')
        const newToken = res.data.token
        localStorage.setItem('pharma_token', newToken)
        api.defaults.headers.common.Authorization = `Bearer ${newToken}`
        processQueue(null, newToken)
        originalRequest.headers.Authorization = `Bearer ${newToken}`
        return api(originalRequest)
      } catch (refreshError) {
        processQueue(refreshError, null)
        localStorage.removeItem('pharma_token')
        window.location.href = '/login'
        return Promise.reject(refreshError)
      } finally {
        isRefreshing = false
      }
    }

    return Promise.reject(error)
  }
)

export default api

// ── Auth ──────────────────────────────────────────────────────────────────
export const authService = {
  login:          (data)  => api.post('/auth/login', data),
  register:       (data)  => api.post('/auth/register', data),
  me:             ()      => api.get('/auth/me'),
  updateProfile:  (data)  => api.put('/auth/profile', data),
  changePassword: (data)  => api.put('/auth/password', data),
  forgotPassword: (email) => api.post('/auth/forgot-password', { email }),
  resetPassword:  (data)  => api.post('/auth/reset-password', data),
  refresh:        ()      => api.post('/auth/refresh'),
  logout:         ()      => api.post('/auth/logout'),
}

// ── Medicines ─────────────────────────────────────────────────────────────
export const medicineService = {
  getAll:      (params)     => api.get('/medicines', { params }),
  getById:     (id)         => api.get(`/medicines/${id}`),
  create:      (data)       => api.post('/medicines', data),
  update:      (id, data)   => api.put(`/medicines/${id}`, data),
  remove:      (id)         => api.delete(`/medicines/${id}`),
  updateStock: (id, data)   => api.patch(`/medicines/${id}/stock`, data),
  uploadImage: (id, file)   => {
    const form = new FormData()
    form.append('image', file)
    return api.post(`/medicines/${id}/image`, form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
  },
}

// ── Suppliers ─────────────────────────────────────────────────────────────
export const supplierService = {
  getAll:  (params)   => api.get('/suppliers', { params }),
  getById: (id)       => api.get(`/suppliers/${id}`),
  create:  (data)     => api.post('/suppliers', data),
  update:  (id, data) => api.put(`/suppliers/${id}`, data),
  remove:  (id)       => api.delete(`/suppliers/${id}`),
}

// ── Sales ─────────────────────────────────────────────────────────────────
export const saleService = {
  getAll:  (params) => api.get('/sales', { params }),
  getById: (id)     => api.get(`/sales/${id}`),
  create:  (data)   => api.post('/sales', data),
}

// ── Purchases ─────────────────────────────────────────────────────────────
export const purchaseService = {
  getAll:  (params) => api.get('/purchases', { params }),
  getById: (id)     => api.get(`/purchases/${id}`),
  create:  (data)   => api.post('/purchases', data),
}

// ── Inventory ─────────────────────────────────────────────────────────────
export const inventoryService = {
  getAll: (params) => api.get('/inventory', { params }),
}

// ── Alerts ────────────────────────────────────────────────────────────────
export const alertService = {
  getAll:    (params) => api.get('/alerts', { params }),
  markRead:  (id)     => api.put(`/alerts/${id}`, { status: 'read' }),
  remove:    (id)     => api.delete(`/alerts/${id}`),
}

// ── Dashboard ─────────────────────────────────────────────────────────────
export const dashboardService = {
  getStats: () => api.get('/dashboard/stats'),
}

// ── Reports ───────────────────────────────────────────────────────────────
export const reportService = {
  getSales:     (params) => api.get('/reports/sales',      { params }),
  getInventory: (params) => api.get('/reports/inventory',  { params }),
  getExpiry:    (params) => api.get('/reports/expiry',     { params }),
  getPurchases: (params) => api.get('/reports/purchases',  { params }),
  getSuppliers: (params) => api.get('/reports/suppliers',  { params }),
  getLowStock:  (params) => api.get('/reports/low-stock',  { params }),
}

// ── Forecast ──────────────────────────────────────────────────────────────
export const forecastService = {
  getMedicines: ()                => api.get('/forecast/medicines'),
  predict:      (id, periods=30) => api.get(`/forecast/predict/${id}`, { params: { periods } }),
  health:       ()                => api.get('/forecast/health'),
}

// ── Users (admin only) ────────────────────────────────────────────────────
export const userService = {
  getAll:        (params)   => api.get('/users', { params }),
  getById:       (id)       => api.get(`/users/${id}`),
  update:        (id, data) => api.put(`/users/${id}`, data),
  remove:        (id)       => api.delete(`/users/${id}`),
  toggleStatus:  (id)       => api.patch(`/users/${id}/toggle-status`),
}

// ── Customers ─────────────────────────────────────────────────────────────
export const customerService = {
  getAll:  (params)   => api.get('/customers', { params }),
  getById: (id)       => api.get(`/customers/${id}`),
  create:  (data)     => api.post('/customers', data),
  update:  (id, data) => api.put(`/customers/${id}`, data),
  remove:  (id)       => api.delete(`/customers/${id}`),
}
