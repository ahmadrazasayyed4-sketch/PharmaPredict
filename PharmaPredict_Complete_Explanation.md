# PharmaPredict – Complete Project Documentation

---

## 1. PROJECT INTRODUCTION

### What is PharmaPredict?
PharmaPredict is an **AI-powered Pharmacy Inventory Management System**. It is a full-stack web application that allows pharmacy staff to manage their entire operations — medicines, sales, purchases, suppliers, inventory alerts, and AI-based future sales forecasting — from a single centralized platform.

### What Problem Does It Solve?
Traditional pharmacies face the following problems:
- Medicines expire without anyone noticing
- Stock runs out and patients cannot get their medicines
- No digital record of sales transactions
- No way to predict future medicine demand for restocking

**PharmaPredict solves all of these problems with automation and AI.**

### Main Objective
> To digitize and automate pharmacy operations — including inventory tracking, sales management, automatic alert generation, and AI-based demand forecasting — in one unified system.

---

## 2. TECHNOLOGIES USED

### Frontend
| Technology | Description | Why Used |
|---|---|---|
| **React.js** | JavaScript UI library | Building reusable components, fast UI updates via Virtual DOM |
| **React Router v6** | Client-side routing | Navigation between pages without full page reload |
| **Axios** | HTTP client | Making API requests to the backend |
| **Chart.js** | Graph/chart library | Dashboard analytics and forecast visualization |
| **Lucide React** | Icon library | All icons (bell, trash, eye, trending-up etc.) |
| **Vite** | Build tool | Fast development server and optimized production builds |
| **Pure CSS** | Custom styling | No Bootstrap or Tailwind — full control over design |

### Backend
| Technology | Description | Why Used |
|---|---|---|
| **Node.js** | JavaScript runtime | Running server-side JavaScript |
| **Express.js** | Web framework | Building REST API routes efficiently |
| **MongoDB** | NoSQL database | Flexible document storage for pharmacy data |
| **Mongoose** | MongoDB ODM | Schema definition and database query abstraction |
| **JWT (jsonwebtoken)** | Authentication tokens | Stateless user authentication |
| **bcryptjs** | Password hashing | Securely storing passwords (never plain text) |
| **Helmet** | Security middleware | Setting secure HTTP headers |
| **CORS** | Cross-origin policy | Allowing frontend to communicate with backend |
| **Morgan** | HTTP request logger | Logging incoming requests during development |
| **Axios** | HTTP client | Node.js calling the Python forecasting service |

### AI / Forecasting Service
| Technology | Description | Why Used |
|---|---|---|
| **Python** | Programming language | Best ecosystem for ML/statistics libraries |
| **Flask** | Python web framework | Creating a lightweight REST API for forecasting |
| **flask-cors** | CORS for Flask | Allowing cross-origin requests from Node.js |
| **statsmodels** | Statistics library | Holt-Winters Exponential Smoothing model |
| **pandas** | Data manipulation | Processing and aggregating sales time-series data |
| **numpy** | Numerical computing | Mathematical computations for forecasting |
| **pymongo** | MongoDB Python driver | Directly reading sales data from MongoDB |

---

## 3. PROJECT STRUCTURE

```
pharmakiro/
└── pharmapredict/
    ├── frontend/                    ← React Application (Port 3000)
    │   ├── src/
    │   │   ├── App.jsx              ← Main routing configuration
    │   │   ├── main.jsx             ← React entry point
    │   │   ├── pages/
    │   │   │   ├── public/          ← Pages accessible without login
    │   │   │   │   ├── HomePage.jsx
    │   │   │   │   ├── AboutPage.jsx
    │   │   │   │   ├── FeaturesPage.jsx
    │   │   │   │   └── ContactPage.jsx
    │   │   │   ├── auth/            ← Authentication pages
    │   │   │   │   ├── LoginPage.jsx
    │   │   │   │   └── RegisterPage.jsx
    │   │   │   └── dashboard/       ← Protected pages (login required)
    │   │   │       ├── DashboardPage.jsx
    │   │   │       ├── MedicinesPage.jsx
    │   │   │       ├── InventoryPage.jsx
    │   │   │       ├── SalesPage.jsx
    │   │   │       ├── PurchasesPage.jsx
    │   │   │       ├── SuppliersPage.jsx
    │   │   │       ├── AlertsPage.jsx
    │   │   │       ├── ReportsPage.jsx
    │   │   │       ├── ForecastPage.jsx
    │   │   │       ├── SettingsPage.jsx
    │   │   │       └── modals/
    │   │   │           ├── MedicineModal.jsx
    │   │   │           ├── ViewMedicineModal.jsx
    │   │   │           ├── StockUpdateModal.jsx
    │   │   │           ├── SaleModal.jsx
    │   │   │           ├── ViewSaleModal.jsx
    │   │   │           ├── PurchaseModal.jsx
    │   │   │           └── SupplierModal.jsx
    │   │   ├── layouts/
    │   │   │   ├── DashboardLayout.jsx   ← Dashboard wrapper (sidebar + navbar)
    │   │   │   ├── DashboardNavbar.jsx   ← Top navigation bar
    │   │   │   ├── Sidebar.jsx           ← Left navigation sidebar
    │   │   │   ├── PublicLayout.jsx      ← Public pages wrapper
    │   │   │   └── PublicNavbar.jsx      ← Public navigation bar
    │   │   ├── components/
    │   │   │   ├── DashboardCard.jsx     ← Stats card component
    │   │   │   ├── StatusBadge.jsx       ← Colored status labels
    │   │   │   ├── LoadingSpinner.jsx    ← Loading indicator
    │   │   │   ├── Pagination.jsx        ← Table pagination
    │   │   │   ├── ConfirmDialog.jsx     ← Delete confirmation dialog
    │   │   │   ├── EmptyState.jsx        ← No data placeholder
    │   │   │   ├── ProtectedRoute.jsx    ← Route guard for auth
    │   │   │   └── ThemeToggle.jsx       ← Dark/light mode switch
    │   │   ├── context/
    │   │   │   ├── AuthContext.jsx       ← Global user authentication state
    │   │   │   ├── ThemeContext.jsx      ← Global theme state
    │   │   │   └── ToastContext.jsx      ← Global notifications state
    │   │   ├── services/
    │   │   │   └── api.js               ← Axios instance + all API functions
    │   │   └── styles/
    │   │       ├── variables.css         ← CSS custom properties (colors, spacing)
    │   │       ├── global.css            ← Global reset and base styles
    │   │       ├── buttons.css           ← Button styles
    │   │       ├── forms.css             ← Form input styles
    │   │       ├── navbar.css            ← Navigation bar styles
    │   │       ├── sidebar.css           ← Sidebar styles
    │   │       ├── dashboard.css         ← Dashboard layout and cards
    │   │       ├── tables.css            ← Table styles
    │   │       ├── pages.css             ← Page-specific styles
    │   │       └── responsive.css        ← Media queries (320px to 1920px)
    │   ├── vercel.json                   ← Vercel SPA rewrite rules
    │   └── package.json
    │
    ├── backend/                         ← Node.js API Server (Port 5000)
    │   ├── server.js                    ← Main Express application entry point
    │   ├── .env                         ← Environment variables
    │   ├── config/
    │   │   └── database.js              ← MongoDB connection setup
    │   ├── models/
    │   │   ├── User.js                  ← User schema (auth)
    │   │   ├── Medicine.js              ← Medicine schema
    │   │   ├── Sale.js                  ← Sales transaction schema
    │   │   ├── Purchase.js              ← Purchase schema
    │   │   ├── Supplier.js              ← Supplier schema
    │   │   ├── Alert.js                 ← Alert schema
    │   │   └── Counter.js               ← Auto-increment counter schema
    │   ├── controllers/
    │   │   ├── authController.js        ← Register, login, profile
    │   │   ├── medicineController.js    ← Medicine CRUD
    │   │   ├── saleController.js        ← Sale create and list
    │   │   ├── purchaseController.js    ← Purchase create and list
    │   │   ├── supplierController.js    ← Supplier CRUD
    │   │   ├── alertController.js       ← Alert list, mark read, delete
    │   │   ├── dashboardController.js   ← Stats and chart data
    │   │   ├── reportController.js      ← 6 report types
    │   │   └── forecastController.js    ← Proxy to Python service
    │   ├── routes/
    │   │   ├── auth.js
    │   │   ├── medicines.js
    │   │   ├── sales.js
    │   │   ├── purchases.js
    │   │   ├── suppliers.js
    │   │   ├── alerts.js
    │   │   ├── dashboard.js
    │   │   ├── inventory.js
    │   │   ├── reports.js
    │   │   └── forecast.js
    │   ├── middleware/
    │   │   └── auth.js                  ← JWT verification middleware
    │   ├── services/
    │   │   ├── salesService.js          ← Sale validation + stock deduction
    │   │   ├── inventoryService.js      ← Automatic alert generation
    │   │   └── alertService.js          ← Alert count utilities
    │   └── scripts/                     ← Data management scripts
    │       ├── seed.js
    │       ├── seed_forecast.js
    │       ├── final_setup_v2.js
    │       └── ... (other scripts)
    │
    └── python_forecast/                 ← AI Forecasting Service (Port 5001)
        ├── app.py                       ← Flask API + Holt-Winters model
        ├── requirements.txt             ← Python dependencies
        └── check_params.py              ← Model parameter inspection script
```

---

## 4. COMPLETE CODE EXPLANATION

### 4.1 `backend/server.js` — Application Entry Point

```javascript
require('dotenv').config()         // Load environment variables from .env
const express = require('express') // Import Express framework
const cors = require('cors')
const helmet = require('helmet')
const morgan = require('morgan')
const connectDB = require('./config/database')

const app = express()

connectDB()  // Establish MongoDB connection

// Security and parsing middleware
app.use(helmet())              // Set secure HTTP headers
app.use(cors({ origin: ... })) // Allow specific frontend origins
app.use(express.json({ limit: '10mb' })) // Parse JSON request bodies
app.use(morgan('dev'))         // Log HTTP requests in development

// Register all API routes
app.use('/api/auth',      require('./routes/auth'))
app.use('/api/medicines', require('./routes/medicines'))
app.use('/api/sales',     require('./routes/sales'))
app.use('/api/purchases', require('./routes/purchases'))
app.use('/api/suppliers', require('./routes/suppliers'))
app.use('/api/inventory', require('./routes/inventory'))
app.use('/api/alerts',    require('./routes/alerts'))
app.use('/api/dashboard', require('./routes/dashboard'))
app.use('/api/reports',   require('./routes/reports'))
app.use('/api/forecast',  require('./routes/forecast'))

// Health check endpoint
app.get('/api/health', (req, res) => res.json({ status: 'ok' }))

// Global error handler
app.use((err, req, res, next) => {
  res.status(err.status || 500).json({ message: err.message })
})

const PORT = process.env.PORT || 5000
app.listen(PORT, () => console.log(`Server running on port ${PORT}`))
```

**Purpose:** This is the central entry point of the backend. It initializes the Express application, connects to MongoDB, registers all middleware, and mounts all route handlers.

---

### 4.2 `backend/models/Medicine.js` — Medicine Database Schema

```javascript
const medicineSchema = new mongoose.Schema({
  name:          { type: String, required: true, trim: true },
  genericName:   { type: String, trim: true },
  category:      { type: String, required: true },
  manufacturer:  { type: String, required: true },
  batchNumber:   { type: String, required: true },
  quantity:      { type: Number, required: true, min: 0, default: 0 },
  minimumStock:  { type: Number, required: true, min: 0, default: 10 },
  purchasePrice: { type: Number, required: true, min: 0 },
  sellingPrice:  { type: Number, required: true, min: 0 },
  manufacturingDate: { type: Date },
  expiryDate:    { type: Date, required: true },
  supplier:      { type: mongoose.Schema.Types.ObjectId, ref: 'Supplier' },
  description:   { type: String },
}, { timestamps: true })

// Full-text search indexes for performance
medicineSchema.index({ name: 'text', genericName: 'text', manufacturer: 'text' })
medicineSchema.index({ category: 1 })
medicineSchema.index({ expiryDate: 1 })
```

**Purpose:** Defines the structure/blueprint for every medicine document stored in MongoDB. The `ref: 'Supplier'` creates a relationship between Medicine and Supplier collections.

---

### 4.3 `backend/models/User.js` — User Authentication Schema

```javascript
const userSchema = new mongoose.Schema({
  name:     { type: String, required: true },
  email:    { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true, minlength: 8 },
  role:     { type: String, enum: ['admin','pharmacist','manager','staff'], default: 'pharmacist' },
  phone:    { type: String },
})

// Hash password before saving to database
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next()
  const salt = await bcrypt.genSalt(12)
  this.password = await bcrypt.hash(this.password, salt)
  next()
})

// Method to compare entered password with stored hash
userSchema.methods.matchPassword = async function(enteredPassword) {
  return bcrypt.compare(enteredPassword, this.password)
}

// Never expose password in API responses
userSchema.methods.toJSON = function() {
  const obj = this.toObject()
  delete obj.password
  return obj
}
```

**Purpose:** Manages user accounts. The `pre('save')` hook automatically hashes passwords using bcrypt before storing them, ensuring passwords are never stored in plain text.

---

### 4.4 `backend/models/Sale.js` — Sales Transaction Schema

```javascript
const saleSchema = new mongoose.Schema({
  invoiceNumber: { type: String, unique: true },  // Auto-generated: INV-000001
  customer: {
    name:  { type: String, default: 'Walk-in Customer' },
    phone: { type: String },
    email: { type: String },
  },
  medicines: [{
    medicine:     { type: ObjectId, ref: 'Medicine', required: true },
    quantity:     { type: Number, required: true, min: 1 },
    sellingPrice: { type: Number, required: true, min: 0 },
  }],
  totalAmount:    { type: Number, required: true },
  paymentStatus:  { type: String, enum: ['Paid', 'Pending', 'Partial'], default: 'Paid' },
  date:           { type: Date, default: Date.now },
  isForecastData: { type: Boolean, default: false }, // Hides AI training data from Sales page
})

// Auto-generate sequential invoice number
saleSchema.pre('save', async function(next) {
  if (!this.invoiceNumber) {
    const counter = await Counter.findByIdAndUpdate(
      { _id: 'invoiceNumber' },
      { $inc: { seq: 1 } },
      { new: true, upsert: true }
    )
    this.invoiceNumber = `INV-${String(counter.seq).padStart(6, '0')}`
  }
  next()
})
```

**Purpose:** Records every sale transaction. The `isForecastData` flag separates AI training data from real transactions so the Sales page only displays genuine sales.

---

### 4.5 `backend/middleware/auth.js` — JWT Authentication Guard

```javascript
exports.protect = async (req, res, next) => {
  let token

  // Extract token from Authorization header: "Bearer <token>"
  if (req.headers.authorization?.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1]
  }

  if (!token) return res.status(401).json({ message: 'Not authorized, no token' })

  // Verify token signature and expiry
  const decoded = jwt.verify(token, process.env.JWT_SECRET)

  // Attach authenticated user to the request object
  req.user = await User.findById(decoded.id).select('-password')

  next() // Proceed to the route handler
}
```

**Purpose:** Acts as a security guard for all protected API routes. Every request to `/api/medicines`, `/api/sales`, etc. passes through this middleware first. Invalid or expired tokens are rejected with a 401 error.

---

### 4.6 `backend/controllers/authController.js` — Registration and Login

**Register Function:**
```javascript
exports.register = async (req, res) => {
  const { name, email, phone, password, role } = req.body

  // Validate required fields
  if (!name || !email || !password)
    return res.status(400).json({ message: 'Name, email and password are required' })

  // Check if email already exists
  const exists = await User.findOne({ email })
  if (exists) return res.status(400).json({ message: 'Email already registered' })

  // Create user — password is auto-hashed by the pre-save hook
  const user = await User.create({ name, email, phone, password, role })

  // Generate JWT token (7 days validity)
  const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' })

  res.status(201).json({ token, user })
}
```

**Login Function:**
```javascript
exports.login = async (req, res) => {
  const { email, password } = req.body

  // Find user with password field (normally excluded)
  const user = await User.findOne({ email }).select('+password')
  if (!user) return res.status(401).json({ message: 'Invalid email or password' })

  // Compare entered password with stored bcrypt hash
  const isMatch = await user.matchPassword(password)
  if (!isMatch) return res.status(401).json({ message: 'Invalid email or password' })

  // Generate and return JWT token
  const token = generateToken(user._id)
  res.json({ token, user: safeUser })
}
```

---

### 4.7 `backend/controllers/saleController.js` — Creating a Sale

```javascript
exports.create = async (req, res) => {
  const { medicines, customer, totalAmount, paymentStatus } = req.body

  if (!medicines || !medicines.length)
    return res.status(400).json({ message: 'At least one medicine is required' })

  // Step 1: Validate all medicines (expiry check + stock check)
  const errors = await validateSaleItems(medicines)
  if (errors.length) return res.status(400).json({ message: errors.join('; ') })

  // Step 2: Create and save the sale record
  const sale = await Sale.create({ medicines, customer, totalAmount, paymentStatus })

  // Step 3: Deduct sold quantities from medicine stock
  await deductStock(medicines)

  // Step 4: Check inventory and generate new alerts if needed
  await checkAndGenerateAlerts()

  res.status(201).json(populated)
}
```

**Purpose:** The complete sale creation pipeline — validation, recording, stock deduction, and alert generation all happen in sequence.

---

### 4.8 `backend/services/inventoryService.js` — Automatic Alert Generation

```javascript
exports.checkAndGenerateAlerts = async () => {
  const medicines = await Medicine.find({})
  const today = new Date()

  for (const med of medicines) {
    const expiry = new Date(med.expiryDate)
    const daysLeft = Math.ceil((expiry - today) / (1000 * 60 * 60 * 24))

    // Out of stock
    if (med.quantity === 0) {
      await Alert.findOneAndUpdate(
        { type: 'out_of_stock', medicine: med._id },
        { message: `${med.name} is out of stock.`, status: 'unread' },
        { upsert: true }  // Create if not exists, update if exists
      )
    }

    // Expired
    if (daysLeft <= 0) {
      await Alert.findOneAndUpdate(...)
    }

    // Expiring within 90 days
    if (daysLeft > 0 && daysLeft <= 90) {
      await Alert.findOneAndUpdate(...)
    }

    // Below minimum stock
    if (med.quantity > 0 && med.quantity <= med.minimumStock) {
      await Alert.findOneAndUpdate(...)
    }
  }
}
```

**Purpose:** Automatically scans all medicines and creates/updates alerts. The `upsert: true` option prevents duplicate alerts — existing alerts are updated, new ones are created.

---

### 4.9 `backend/controllers/forecastController.js` — AI Service Proxy

```javascript
const FORECAST_URL = process.env.FORECAST_SERVICE_URL || 'http://localhost:5001'

const proxy = async (res, path) => {
  try {
    const response = await axios.get(`${FORECAST_URL}${path}`, { timeout: 60000 })
    return res.json(response.data)
  } catch (err) {
    if (err.code === 'ECONNREFUSED') {
      return res.status(503).json({
        message: 'Forecast service is not running.',
        offline: true
      })
    }
    return res.status(err.response?.status || 500).json(err.response?.data)
  }
}

// GET /api/forecast/medicines — Returns medicines with sales history
exports.getMedicines = async (req, res) => {
  await proxy(res, '/medicines')
}

// GET /api/forecast/predict/:medicineId?periods=30
exports.predict = async (req, res) => {
  const { medicineId } = req.params
  const periods = req.query.periods || 30
  await proxy(res, `/predict/${medicineId}?periods=${periods}`)
}
```

**Purpose:** Acts as a secure proxy between the React frontend and the Python forecasting service. JWT authentication is enforced at the Node.js level — the Python service itself has no authentication.

---

### 4.10 `frontend/src/App.jsx` — Routing Configuration

```jsx
export default function App() {
  return (
    <ThemeProvider>       {/* Provides dark/light theme to all components */}
      <AuthProvider>      {/* Provides user state to all components */}
        <ToastProvider>   {/* Provides notification system to all components */}
          <BrowserRouter>
            <Routes>
              {/* Public routes — accessible without login */}
              <Route path="/"        element={<HomePage />} />
              <Route path="/about"   element={<AboutPage />} />
              <Route path="/login"   element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />

              {/* Protected dashboard routes — login required */}
              <Route path="/dashboard" element={
                <ProtectedRoute>
                  <DashboardLayout />   {/* Contains Sidebar + Navbar */}
                </ProtectedRoute>
              }>
                <Route index           element={<DashboardPage />} />
                <Route path="medicines" element={<MedicinesPage />} />
                <Route path="sales"    element={<SalesPage />} />
                <Route path="purchases" element={<PurchasesPage />} />
                <Route path="suppliers" element={<SuppliersPage />} />
                <Route path="alerts"   element={<AlertsPage />} />
                <Route path="reports"  element={<ReportsPage />} />
                <Route path="forecast" element={<ForecastPage />} />
                <Route path="settings" element={<SettingsPage />} />
              </Route>
            </Routes>
          </BrowserRouter>
        </ToastProvider>
      </AuthProvider>
    </ThemeProvider>
  )
}
```

**Purpose:** The root component that sets up routing. `ProtectedRoute` checks if the user is authenticated — if not, it redirects to `/login`. Nested routes under `/dashboard` all share the same `DashboardLayout`.

---

### 4.11 `frontend/src/context/AuthContext.jsx` — Global Authentication State

```jsx
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const fetchedRef = useRef(false)

  // On app mount, restore session from stored token (runs only once)
  useEffect(() => {
    if (fetchedRef.current) return
    fetchedRef.current = true

    const storedToken = localStorage.getItem('pharma_token')
    if (!storedToken) { setLoading(false); return }

    api.get('/auth/me')
      .then(res => setUser(res.data.user))
      .catch(() => localStorage.removeItem('pharma_token'))
      .finally(() => setLoading(false))
  }, [])

  const login = async (email, password) => {
    const res = await api.post('/auth/login', { email, password })
    localStorage.setItem('pharma_token', res.data.token)
    setUser(res.data.user)
    return res.data.user
  }

  const register = async (data) => {
    const res = await api.post('/auth/register', data)
    localStorage.setItem('pharma_token', res.data.token)
    setUser(res.data.user)
    return res.data.user
  }

  const logout = () => {
    localStorage.removeItem('pharma_token')
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, setUser }}>
      {children}
    </AuthContext.Provider>
  )
}
```

**Purpose:** Manages the global authentication state. Any component in the app can access the current user, call `login()`, `register()`, or `logout()` through the `useAuth()` hook.

---

### 4.12 `frontend/src/services/api.js` — Centralized API Layer

```javascript
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  headers: { 'Content-Type': 'application/json' },
})

// Automatically attach JWT token to every outgoing request
api.interceptors.request.use(config => {
  const token = localStorage.getItem('pharma_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// Handle 401 responses globally — force logout
api.interceptors.response.use(
  response => response,
  error => {
    if (error.response?.status === 401) {
      localStorage.removeItem('pharma_token')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

// Service objects for each feature
export const medicineService = {
  getAll:      (params) => api.get('/medicines', { params }),
  getById:     (id)     => api.get(`/medicines/${id}`),
  create:      (data)   => api.post('/medicines', data),
  update:      (id, data) => api.put(`/medicines/${id}`, data),
  remove:      (id)     => api.delete(`/medicines/${id}`),
  updateStock: (id, data) => api.patch(`/medicines/${id}/stock`, data),
}

export const forecastService = {
  getMedicines: ()                => api.get('/forecast/medicines'),
  predict:      (id, periods=30) => api.get(`/forecast/predict/${id}`, { params: { periods } }),
  health:       ()                => api.get('/forecast/health'),
}
// ... saleService, purchaseService, supplierService, etc.
```

**Purpose:** Single source of truth for all API calls. The Axios interceptors handle JWT attachment and automatic logout on token expiry, so every component gets these behaviors for free.

---

### 4.13 `python_forecast/app.py` — AI Forecasting Engine

```python
@app.route('/predict/<medicine_id>', methods=['GET'])
def predict(medicine_id):
    periods = int(request.args.get('periods', 30))
    db = get_db()

    # Step 1: Aggregate daily sales from MongoDB
    pipeline = [
        { '$unwind': '$medicines' },
        { '$match': { 'medicines.medicine': ObjectId(medicine_id) } },
        { '$project': {
            'date': { '$dateToString': { 'format': '%Y-%m-%d', 'date': '$date' } },
            'quantity': '$medicines.quantity'
        }},
        { '$group': {
            '_id': '$date',
            'total_qty': { '$sum': '$quantity' }
        }},
        { '$sort': { '_id': 1 } }
    ]
    rows = list(db.sales.aggregate(pipeline))

    # Step 2: Reject if insufficient data
    if len(rows) < 3:
        return jsonify({ 'insufficient': True, 'dataPoints': len(rows) }), 200

    # Step 3: Build time-series DataFrame, fill missing dates with 0
    df = pd.DataFrame([{'ds': r['_id'], 'y': float(r['total_qty'])} for r in rows])
    df['ds'] = pd.to_datetime(df['ds'])
    full_range = pd.date_range(start=df['ds'].min(), end=df['ds'].max(), freq='D')
    df = df.set_index('ds').reindex(full_range, fill_value=0.0).reset_index()
    df.columns = ['ds', 'y']
    series = df['y'].values.astype(float)

    # Step 4: Train Holt-Winters model
    model = ExponentialSmoothing(
        series,
        trend='add',               # Additive trend component
        seasonal='add',            # Additive seasonal component
        seasonal_periods=7,        # 7-day weekly cycle
        damped_trend=True          # Prevents over-optimistic long-range predictions
    )
    fit = model.fit(optimized=True, remove_bias=True)
    # optimized=True: automatically finds best alpha, beta, gamma, phi values

    # Step 5: Generate forecast
    forecast_mean = np.maximum(0, fit.forecast(periods))  # No negative predictions

    # Step 6: Calculate 80% confidence interval
    residuals = series - fit.fittedvalues
    rmse = float(np.sqrt(np.mean(residuals ** 2)))
    z = 1.28  # Z-score for 80% confidence level

    # Step 7: Detect trend direction
    avg_hist = float(np.mean([h['quantity'] for h in historical]))
    avg_pred = total_predicted / periods
    if avg_pred > avg_hist * 1.05:    trend = 'increasing'
    elif avg_pred < avg_hist * 0.95:  trend = 'decreasing'
    else:                             trend = 'stable'

    return jsonify({
        'historical':  [ { 'date': ..., 'quantity': ... } ],
        'predictions': [ { 'date': ..., 'predicted': ..., 'lower': ..., 'upper': ... } ],
        'summary': {
            'dataPoints': len(rows),
            'forecastDays': periods,
            'avgDailyPredicted': round(avg_pred, 2),
            'totalPredicted30Days': round(total_predicted, 0),
            'trend': trend,
            'trainedOn': df['ds'].max().strftime('%Y-%m-%d')
        }
    })
```

---

## 5. COMPLETE WORKFLOW

### Architecture Overview
```
React (Port 3000)
     ↓  Axios HTTP requests
Node.js / Express (Port 5000)  ←→  MongoDB (Port 27017)
     ↓  Axios proxy calls
Python Flask (Port 5001)       ←→  MongoDB (Port 27017)
```

### Flow 1: User Login
```
1. User submits LoginPage form
2. AuthContext.login(email, password) is called
3. Axios POST → /api/auth/login
4. authController verifies password with bcrypt.compare()
5. JWT token is generated (7 days validity)
6. Token stored in localStorage
7. User state updated in AuthContext
8. React Router redirects to /dashboard
```

### Flow 2: Adding a New Medicine
```
1. User fills MedicineModal form
2. medicineService.create(data) is called
3. Axios POST → /api/medicines (with JWT token in header)
4. protect middleware verifies JWT
5. medicineController.create() saves to MongoDB
6. checkAndGenerateAlerts() runs to check new stock status
7. Response returns → React shows success toast
8. MedicinesPage re-fetches and updates the table
```

### Flow 3: Recording a Sale
```
1. User opens SaleModal, selects medicine and quantity
2. saleService.create(saleData) is called
3. Axios POST → /api/sales
4. JWT middleware authenticates the request
5. salesService.validateSaleItems():
   - Check: Is medicine expired? → Block if yes
   - Check: Is stock sufficient? → Block if no
6. Sale.create() saves the transaction to MongoDB
7. deductStock() reduces medicine.quantity via $inc
8. checkAndGenerateAlerts() generates new alerts if stock is low
9. Success response → Frontend updates
```

### Flow 4: AI Forecast Request
```
1. User opens ForecastPage, selects a medicine
2. forecastService.predict(medicineId, 30) is called
3. Axios GET → /api/forecast/predict/:id
4. JWT middleware authenticates
5. forecastController proxies to Python: axios.get('http://localhost:5001/predict/:id')
6. Python Flask queries MongoDB directly for sales data
7. Aggregates daily quantities from Sales collection
8. Holt-Winters model trains on 60 days of data
9. Generates 30-day forecast with confidence intervals
10. JSON response flows back: Flask → Node → React
11. Chart.js renders the forecast graph
```

---

## 6. MACHINE LEARNING MODEL

### Algorithm: Holt-Winters Exponential Smoothing
**Library:** `statsmodels.tsa.holtwinters.ExponentialSmoothing`
**Model Type:** ETS(A, Ad, A) — Additive Error, Additive Damped Trend, Additive Seasonal

### Why This Algorithm?
- Specifically designed for time-series with trend and seasonality
- No GPU required — runs on CPU in milliseconds
- Works with as few as 10 data points
- Produces probabilistic confidence intervals
- Ideal for daily pharmacy sales patterns

### 4 Learnable Parameters:
| Parameter | Symbol | Meaning |
|---|---|---|
| Level smoothing | α (alpha) | How fast the baseline reacts to new data |
| Trend smoothing | β (beta) | How fast the trend component updates |
| Seasonal smoothing | γ (gamma) | How fast the weekly pattern updates |
| Damping factor | φ (phi) | How much the trend slows over time |

### Plus Initial State Values:
- Initial level (L₀)
- Initial trend (T₀)
- 7 initial seasonal factors (S₁ to S₇) — one per day of week

**Total: ~10 parameters**

### Actual Fitted Values (From Your Data):
| Medicine | α | β | γ | φ | RMSE |
|---|---|---|---|---|---|
| Amoxicillin 500mg | 0.0000 | 0.0000 | 0.0000 | 0.800 | 0.94 |
| Paracetamol 500mg | 0.0000 | 0.0000 | 0.0000 | 0.800 | 0.94 |
| Pantoprazole 40mg | 0.0000 | 0.0000 | 0.0000 | 0.864 | 0.81 |

Alpha = 0 means the data is very consistent — the model gives equal weight to all historical data points.

### Confidence Interval Calculation:
```python
rmse = sqrt(mean((actual - fitted)²))  # Root Mean Squared Error
z = 1.28                                # 80% confidence level Z-score

upper_bound = prediction + (z × rmse × (1 + i×0.01))  # Widens over time
lower_bound = prediction - (z × rmse × (1 + i×0.01))
```

### Input → Processing → Output:
```
INPUT:  60 days of daily sales per medicine
        [2026-08-01: 5, 2026-08-02: 7, 2026-08-03: 4 ...]

PROCESSING:
- Fill missing dates with 0
- Train Holt-Winters model
- Optimize alpha, beta, gamma, phi automatically
- Learn weekly pattern (Mon=7, Tue=8, Sun=3)

OUTPUT: 30-day forecast
        [2026-11-01: 6.2 (4.9–7.5), 2026-11-02: 4.1 (2.8–5.4) ...]
        + Summary: trend=stable, avgDaily=5.33, total30d=160
```

---

## 7. DATABASE STRUCTURE

### Collection 1: `users`
```
{
  _id, name, email, password(bcrypt_hash),
  role: "admin|pharmacist|manager|staff",
  phone, createdAt, updatedAt
}
```

### Collection 2: `medicines`
```
{
  _id, name, genericName, category, manufacturer, batchNumber,
  quantity, minimumStock, purchasePrice, sellingPrice,
  manufacturingDate, expiryDate, supplier(ObjectId→suppliers),
  description, createdAt, updatedAt
}
```

### Collection 3: `sales`
```
{
  _id, invoiceNumber("INV-000001"),
  customer: { name, phone, email },
  medicines: [{ medicine(ObjectId→medicines), quantity, sellingPrice }],
  totalAmount, paymentStatus("Paid|Pending|Partial"),
  date, isForecastData(Boolean), createdAt, updatedAt
}
```

### Collection 4: `purchases`
```
{
  _id, supplier(ObjectId→suppliers),
  medicines: [{ medicine, quantity, purchasePrice, batchNumber, expiryDate }],
  totalAmount, paymentStatus, purchaseDate
}
```

### Collection 5: `suppliers`
```
{
  _id, name, companyName, email, phone, address, gstNumber
}
```

### Collection 6: `alerts`
```
{
  _id, type("low_stock|expiry_soon|expired|out_of_stock"),
  medicine(ObjectId→medicines), message,
  status("unread|read"), createdAt, updatedAt
}
```

### Collection 7: `counters`
```
{ _id: "invoiceNumber", seq: 364 }
(Used for auto-incrementing invoice numbers)
```

---

## 8. KEY FEATURES

### 1. Medicine Management
- Add, edit, delete medicines with full details
- Search by name, generic name, manufacturer
- Filter by category and stock status
- View complete details in modal
- Update stock manually

### 2. Sales Management
- Create new sales with multiple medicines
- Auto-generate invoice numbers (INV-000001, INV-000002...)
- Block expired medicines from being sold
- Block sales if stock is insufficient
- Track payment status (Paid / Pending / Partial)
- Custom sale date selection

### 3. Purchase Management
- Record purchases from suppliers
- Automatically increment stock on purchase

### 4. Automatic Inventory Alerts
| Alert Type | Trigger Condition |
|---|---|
| Out of Stock | quantity = 0 |
| Expired | expiryDate ≤ today |
| Expiring Soon | expiryDate ≤ today + 90 days |
| Low Stock | quantity ≤ minimumStock |

### 5. Dashboard Analytics
- 8 summary cards with key metrics
- Monthly sales revenue trend (Line chart)
- Medicine category distribution (Doughnut)
- Stock units by category (Bar chart)
- Expiry status overview (Doughnut)

### 6. Reports (6 Types)
- Inventory Report
- Sales Report
- Purchase Report
- Expiry Report
- Supplier Report
- Low Stock Report
- **CSV Export** for all reports

### 7. AI Sales Forecast
- Select any medicine → generates 30-day prediction
- Blue solid line = Historical actual sales
- Green dashed line = Predicted future sales
- Shaded band = 80% confidence interval
- Summary cards: trend, avg/day, 30-day total
- Daily breakdown table with lower/upper bounds

### 8. Authentication & Security
- Minimum 8-character password requirement
- bcrypt password hashing (12 salt rounds)
- JWT tokens with 7-day expiry
- Role-based access: admin, pharmacist, manager, staff
- Protected routes — unauthorized users redirected to login

### 9. Responsive Design
- Works on all screen sizes: 320px to 1920px
- Mobile: hamburger menu with sliding drawer
- Desktop: collapsible/hideable sidebar
- Touch-friendly tap targets (minimum 44px)

### 10. Dark / Light Theme
- Toggle in navbar
- Preference saved in localStorage
- All components support both themes

---

## 9. INSTALLATION AND EXECUTION

### Prerequisites
- Node.js v18+
- Python 3.x
- MongoDB (local or Atlas)

### Step 1: Clone / Download the Project
```powershell
cd d:\pharmakiro\pharmapredict
```

### Step 2: Install Backend Dependencies
```powershell
cd backend
npm install
```

### Step 3: Configure Environment Variables
Create `backend/.env`:
```
PORT=5000
MONGO_URI=mongodb://localhost:27017/pharmapredict
JWT_SECRET=your_secret_key_here
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:3000
NODE_ENV=development
FORECAST_SERVICE_URL=http://localhost:5001
```

### Step 4: Install Frontend Dependencies
```powershell
cd ../frontend
npm install
```

### Step 5: Install Python Dependencies
```powershell
cd ../python_forecast
pip install flask flask-cors statsmodels pandas numpy pymongo
```

### Step 6: Run All Three Services (Separate Terminals)

**Terminal 1 — Backend:**
```powershell
cd d:\pharmakiro\pharmapredict\backend
npm run dev
# Runs on http://localhost:5000
```

**Terminal 2 — Frontend:**
```powershell
cd d:\pharmakiro\pharmapredict\frontend
npm run dev
# Runs on http://localhost:3000
```

**Terminal 3 — AI Forecast Service:**
```powershell
cd d:\pharmakiro\pharmapredict\python_forecast
python app.py
# Runs on http://localhost:5001
```

### Step 7: Open Browser
```
http://localhost:3000
```

---

## 10. VIVA QUESTIONS AND ANSWERS

**Q1: What is PharmaPredict?**
> PharmaPredict is an AI-powered Pharmacy Inventory Management System built with the MERN stack (MongoDB, Express.js, React.js, Node.js) and a Python Flask microservice for AI-based sales forecasting. It manages medicines, tracks sales and purchases, generates automatic inventory alerts, and predicts future demand using the Holt-Winters time-series algorithm.

**Q2: What machine learning algorithm is used and why?**
> Holt-Winters Exponential Smoothing from the statsmodels library. It was chosen because it is specifically designed for time-series data with trend and seasonal patterns, requires no GPU, trains in milliseconds on small datasets (60 days), and produces confidence intervals. Facebook Prophet was originally planned but failed due to a binary incompatibility with Python 3.13 on Windows.

**Q3: What is JWT and how does it work in this project?**
> JWT (JSON Web Token) is an encrypted string used for stateless authentication. When a user logs in, the server generates a JWT signed with a secret key and sends it to the client. The client stores it in localStorage and sends it in the Authorization header of every subsequent request. The server's `protect` middleware verifies the token's signature and expiry before allowing access to protected routes.

**Q4: What is bcrypt and why is it used?**
> bcrypt is a password hashing library. It converts plain text passwords into irreversible hash strings before storing them in the database. A salt (random data) is added to prevent rainbow table attacks. During login, bcrypt.compare() verifies the entered password against the stored hash without ever reversing the hash.

**Q5: What is CORS and why was it configured?**
> CORS (Cross-Origin Resource Sharing) is a browser security policy that blocks requests from one origin to another by default. Since the frontend (port 3000) and backend (port 5000) have different ports, the browser treats them as different origins. The backend must explicitly allow the frontend origin using the CORS middleware.

**Q6: What is React Context API?**
> Context API is React's built-in global state management solution. It allows data to be shared across all components without prop drilling. Three contexts were created: AuthContext (user authentication state), ThemeContext (dark/light mode), and ToastContext (notification system).

**Q7: Why is the forecasting service a separate Python microservice?**
> Python's ML/statistics libraries (statsmodels, pandas, numpy) do not have Node.js equivalents. Rather than replacing the Node.js backend, a separate Python Flask service was created following the microservices architecture pattern. Node.js proxies forecast requests to Python using Axios, while maintaining JWT security at the Node.js layer.

**Q8: What is the isForecastData flag?**
> To train the AI model, 60 days of historical sales data was inserted for each medicine (approximately 2,880 records). These records should not appear on the Sales page alongside real transactions. The `isForecastData: true` flag marks these training records, and the saleController applies the filter `{ isForecastData: { $ne: true } }` when fetching sales for display.

**Q9: Explain the complete sale creation process.**
> 1. Frontend calls POST /api/sales with cart data  
> 2. JWT middleware authenticates the request  
> 3. salesService.validateSaleItems() checks for expired medicines and sufficient stock  
> 4. Sale.create() saves the transaction to MongoDB (auto-generates invoice number)  
> 5. deductStock() reduces each medicine's quantity using MongoDB's $inc operator  
> 6. checkAndGenerateAlerts() scans all medicines and creates/updates alerts as needed  
> 7. Success response is returned to the frontend

**Q10: What is the model accuracy?**
> The model achieves an RMSE (Root Mean Squared Error) of approximately 0.94 units per day, meaning the average daily prediction error is less than 1 unit. The AIC (Akaike Information Criterion) is 16.56, indicating a good model fit. The 80% confidence interval uses a Z-score of 1.28 applied to the RMSE.

**Q11: What is the system architecture?**
> 3-tier architecture plus a microservice:
> - Presentation Layer: React.js (frontend, port 3000)
> - Business Logic Layer: Node.js + Express.js (backend, port 5000)
> - Data Layer: MongoDB (database, port 27017)
> - AI Microservice: Python Flask (forecasting, port 5001)

**Q12: How does the Holt-Winters model detect trends?**
> After forecasting, the model compares the average predicted daily quantity with the average historical daily quantity. If the predicted average is more than 5% higher, the trend is "increasing." If it is more than 5% lower, the trend is "decreasing." Otherwise it is "stable."

**Q13: What is Mongoose and why was it used?**
> Mongoose is an Object Document Mapper (ODM) for MongoDB and Node.js. It provides schema definition (structure enforcement), built-in validation, relationship references (populate), middleware hooks (pre-save, post-save), and query builder methods. Without Mongoose, raw MongoDB queries would need to be written manually.

**Q14: How does the responsive design work?**
> Pure CSS media queries are used with breakpoints at 320px, 375px, 480px, 640px, 768px, 1024px, 1280px, and 1440px. Below 768px, the sidebar is hidden with `transform: translateX(-100%)` and a hamburger button triggers a slide-in drawer overlay. On desktop, the hamburger button toggles a `fully-hidden` class that slides the sidebar off-screen and expands the main content to full width.

---

## 11. FINAL SUMMARY

**One-paragraph summary for your professor:**

> PharmaPredict is a full-stack AI-powered Pharmacy Inventory Management System. The frontend is built with React.js using Vite, React Router, Chart.js, and Axios. The backend is a Node.js Express REST API with JWT authentication and bcrypt password security. Data is stored in MongoDB using Mongoose for schema validation. A separate Python Flask microservice handles AI forecasting using the Holt-Winters Exponential Smoothing algorithm from statsmodels, which reads sales data directly from MongoDB, trains on 60 days of history per medicine, and returns 30-day demand predictions with 80% confidence intervals. The system automatically generates four types of inventory alerts, provides six report types with CSV export, and features a fully responsive design from 320px to 1920px. The model achieves an RMSE of approximately 0.94 units per day with 10 fitted parameters, detecting stable, increasing, and decreasing demand trends for all 32 medicines in the system.

---

*Total Files: 85+ | Total Lines of Code: ~8,000+ | Services: 3 (Frontend, Backend, AI)*
