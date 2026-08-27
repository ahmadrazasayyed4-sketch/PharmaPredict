# PharmaPredict – Pharmacy Inventory Management System.

A professional, fully responsive pharmacy inventory management web application built with React.js + Node.js + Express + MongoDB.

---

## Tech Stack

**Frontend:** React.js, JSX, JavaScript, CSS3 (no frameworks), React Router, Axios, Chart.js, Lucide React  
**Backend:** Node.js, Express.js, MongoDB, Mongoose, JWT, bcryptjs

---

## Project Structure

```
pharmapredict/
├── frontend/          React.js frontend
├── backend/           Node.js + Express API
├── .env               Root environment variables (copy to backend/.env)
├── .gitignore
└── README.md
```

---

## Setup & Run

### 1. MongoDB

Install and start MongoDB locally:
- Download: https://www.mongodb.com/try/download/community
- Start: `mongod` (default port 27017)

Or use MongoDB Atlas (cloud) — just replace `MONGO_URI` in the `.env`.

---

### 2. Environment Variables

Copy `.env` to `backend/`:

```
PORT=5000
MONGO_URI=mongodb://localhost:27017/pharmapredict
JWT_SECRET=your_strong_secret_here
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:3000
NODE_ENV=development
```

For the frontend, `frontend/.env` already has:
```
VITE_API_URL=http://localhost:5000/api
```

---

### 3. Install Dependencies

**Backend:**
```bash
cd backend
npm install
```

**Frontend:**
```bash
cd frontend
npm install
```

---

### 4. Run the Application

**Backend** (in `backend/` folder):
```bash
npm run dev
```
Runs on http://localhost:5000

**Frontend** (in `frontend/` folder):
```bash
npm run dev
```
Runs on http://localhost:3000

Open http://localhost:3000 in your browser.

---

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register user |
| POST | `/api/auth/login` | Login |
| GET | `/api/auth/me` | Get current user |
| GET | `/api/medicines` | List medicines |
| POST | `/api/medicines` | Add medicine |
| PUT | `/api/medicines/:id` | Update medicine |
| DELETE | `/api/medicines/:id` | Delete medicine |
| PATCH | `/api/medicines/:id/stock` | Update stock |
| GET | `/api/suppliers` | List suppliers |
| POST | `/api/suppliers` | Add supplier |
| GET | `/api/sales` | List sales |
| POST | `/api/sales` | Create sale (auto-deducts stock) |
| GET | `/api/purchases` | List purchases |
| POST | `/api/purchases` | Record purchase (auto-adds stock) |
| GET | `/api/inventory` | Inventory with stock status |
| GET | `/api/alerts` | List alerts |
| PUT | `/api/alerts/:id` | Mark alert read |
| DELETE | `/api/alerts/:id` | Delete alert |
| GET | `/api/dashboard/stats` | Dashboard statistics |
| GET | `/api/reports/sales` | Sales report |
| GET | `/api/reports/inventory` | Inventory report |
| GET | `/api/reports/expiry` | Expiry report |
| GET | `/api/reports/purchases` | Purchases report |
| GET | `/api/reports/suppliers` | Suppliers report |
| GET | `/api/reports/low-stock` | Low stock report |

---

## Features

- Medicine catalogue with full CRUD
- Real-time inventory monitoring with stock status
- Expiry date tracking — expired, expiring soon, active
- Low stock & expiry alerts (auto-generated)
- Supplier management
- Sales management with automatic stock deduction
- Purchase management with automatic stock increment
- Dashboard with Chart.js analytics (sales, stock, categories, expiry)
- Reports with CSV export
- Light / Dark theme (persisted in localStorage)
- JWT authentication with protected routes
- Fully responsive — 320px to 1920px

---

## Business Rules

- **Sale:** Selling expired medicine is blocked. Stock cannot go negative.
- **Purchase:** Completing a purchase automatically increments medicine stock.
- **Alerts:** Generated automatically when medicines go low stock, out of stock, or near/past expiry.
- **Stock status:** In Stock → Low Stock → Out of Stock / Expiring Soon / Expired

---

## Notes

- No AI/ML features are implemented. The architecture is modular so AI/ML can be added as a separate service later.
- Default user role options: `admin`, `pharmacist`, `manager`, `staff`
