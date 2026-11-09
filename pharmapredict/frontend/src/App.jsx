import React from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { ThemeProvider }   from './context/ThemeContext'
import { AuthProvider }    from './context/AuthContext'
import { ToastProvider }   from './context/ToastContext'
import ProtectedRoute      from './components/ProtectedRoute'
import DashboardLayout     from './layouts/DashboardLayout'
import SessionTimeoutModal from './components/SessionTimeoutModal'

// Public pages
import HomePage     from './pages/public/HomePage'
import AboutPage    from './pages/public/AboutPage'
import FeaturesPage from './pages/public/FeaturesPage'
import ContactPage  from './pages/public/ContactPage'

// Auth pages
import LoginPage          from './pages/auth/LoginPage'
import RegisterPage       from './pages/auth/RegisterPage'
import ForgotPasswordPage from './pages/auth/ForgotPasswordPage'
import ResetPasswordPage  from './pages/auth/ResetPasswordPage'

// Dashboard pages
import DashboardPage  from './pages/dashboard/DashboardPage'
import MedicinesPage  from './pages/dashboard/MedicinesPage'
import InventoryPage  from './pages/dashboard/InventoryPage'
import SuppliersPage  from './pages/dashboard/SuppliersPage'
import SalesPage      from './pages/dashboard/SalesPage'
import PurchasesPage  from './pages/dashboard/PurchasesPage'
import AlertsPage     from './pages/dashboard/AlertsPage'
import ReportsPage    from './pages/dashboard/ReportsPage'
import SettingsPage   from './pages/dashboard/SettingsPage'
import ForecastPage   from './pages/dashboard/ForecastPage'
import UsersPage      from './pages/dashboard/UsersPage'
import CustomersPage  from './pages/dashboard/CustomersPage'
import POSPage        from './pages/dashboard/POSPage'

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <ToastProvider>
          <BrowserRouter>
            {/* Session timeout warning — rendered inside AuthProvider */}
            <SessionTimeoutModal />

            <Routes>
              {/* Public */}
              <Route path="/"          element={<HomePage />} />
              <Route path="/about"     element={<AboutPage />} />
              <Route path="/features"  element={<FeaturesPage />} />
              <Route path="/contact"   element={<ContactPage />} />

              {/* Auth */}
              <Route path="/login"                   element={<LoginPage />} />
              <Route path="/register"                element={<RegisterPage />} />
              <Route path="/forgot-password"         element={<ForgotPasswordPage />} />
              <Route path="/reset-password/:token"   element={<ResetPasswordPage />} />

              {/* Dashboard (protected) */}
              <Route path="/dashboard" element={
                <ProtectedRoute>
                  <DashboardLayout />
                </ProtectedRoute>
              }>
                <Route index               element={<DashboardPage />} />
                <Route path="medicines"    element={<MedicinesPage />} />
                <Route path="inventory"    element={<InventoryPage />} />
                <Route path="suppliers"    element={<SuppliersPage />} />
                <Route path="sales"        element={<SalesPage />} />
                <Route path="purchases"    element={<PurchasesPage />} />
                <Route path="alerts"       element={<AlertsPage />} />
                <Route path="reports"      element={<ReportsPage />} />
                <Route path="forecast"     element={<ForecastPage />} />
                <Route path="pos"          element={<POSPage />} />
                <Route path="customers"    element={<CustomersPage />} />
                <Route path="settings"     element={<SettingsPage />} />
                {/* Admin-only */}
                <Route path="users"        element={
                  <ProtectedRoute requiredRole="admin">
                    <UsersPage />
                  </ProtectedRoute>
                } />
              </Route>

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </BrowserRouter>
        </ToastProvider>
      </AuthProvider>
    </ThemeProvider>
  )
}
