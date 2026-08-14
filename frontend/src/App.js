import React, { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import HomePage from './pages/HomePage';
import AboutPage from './pages/AboutPage';
import FeaturesPage from './pages/FeaturesPage';
import ContactPage from './pages/ContactPage';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/dashboard/DashboardPage';
import MedicinesPage from './pages/dashboard/MedicinesPage';
import InventoryPage from './pages/dashboard/InventoryPage';
import SuppliersPage from './pages/dashboard/SuppliersPage';
import SalesPage from './pages/dashboard/SalesPage';
import ReportsPage from './pages/dashboard/ReportsPage';
import AlertsPage from './pages/dashboard/AlertsPage';
import SettingsPage from './pages/dashboard/SettingsPage';
import { ThemeProvider } from './context/ThemeContext';

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('token');
    setIsAuthenticated(!!token);
  }, []);

  return (
    <ThemeProvider>
      <Router>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/features" element={<FeaturesPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/login" element={<LoginPage onLogin={() => setIsAuthenticated(true)} />} />
          <Route path="/dashboard" element={isAuthenticated ? <DashboardPage /> : <Navigate to="/login" replace />} />
          <Route path="/dashboard/medicines" element={isAuthenticated ? <MedicinesPage /> : <Navigate to="/login" replace />} />
          <Route path="/dashboard/inventory" element={isAuthenticated ? <InventoryPage /> : <Navigate to="/login" replace />} />
          <Route path="/dashboard/suppliers" element={isAuthenticated ? <SuppliersPage /> : <Navigate to="/login" replace />} />
          <Route path="/dashboard/sales" element={isAuthenticated ? <SalesPage /> : <Navigate to="/login" replace />} />
          <Route path="/dashboard/reports" element={isAuthenticated ? <ReportsPage /> : <Navigate to="/login" replace />} />
          <Route path="/dashboard/alerts" element={isAuthenticated ? <AlertsPage /> : <Navigate to="/login" replace />} />
          <Route path="/dashboard/settings" element={isAuthenticated ? <SettingsPage /> : <Navigate to="/login" replace />} />
        </Routes>
      </Router>
    </ThemeProvider>
  );
}

export default App;
