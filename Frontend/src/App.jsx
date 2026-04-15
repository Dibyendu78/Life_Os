import React, { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import api from './api/axiosConfig';

import Layout from './components/Layout/Layout';
import Dashboard from './pages/Dashboard';
import Finance from './pages/Finance';
import News from './pages/News';
import Safety from './pages/Safety';
import Travel from './pages/Travel';
import Account from './pages/Account';

import Login from './pages/Login';
import Register from './pages/Register';

// Wrapper component to protect routes using backend Cookie JWT
function AuthWrapper({ children }) {
  const [isAuthenticated, setIsAuthenticated] = useState(null);

  useEffect(() => {
    api.get('/account/check/')
      .then(() => setIsAuthenticated(true))
      .catch(() => setIsAuthenticated(false));
  }, []);

  if (isAuthenticated === null) {
    return (
      <div style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-primary)', color: 'var(--text-muted)' }}>
        Authenticating...
      </div>
    );
  }

  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return children;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public Routes */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Private Routes */}
        <Route element={<AuthWrapper><Layout /></AuthWrapper>}>
          <Route path="/"        element={<Dashboard />} />
          <Route path="/finance" element={<Finance />} />
          <Route path="/news"    element={<News />} />
          <Route path="/safety"  element={<Safety />} />
          <Route path="/travel"  element={<Travel />} />
          <Route path="/account" element={<Account />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
