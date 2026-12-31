import React from 'react'
import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { AuthProvider, useAuth } from './AuthContext';
import Login from './components/login/Login';
import Register from './components/login/Register';
import ForgotPassword from './components/login/ForgotPassword';
import Dashboard from './components/dashboard/Dashboard';
import './index.css';

function Private() {
  return useAuth().user ? <Outlet /> : <Navigate to="/login" replace />;
}
function Guest() {
  return useAuth().user ? <Navigate to="/dashboard" replace /> : <Outlet />;
}

const App = () => {
  return (
    <div>
     <BrowserRouter>
    <AuthProvider>
      <Routes>
        <Route element={<Guest />}>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
        </Route>
        <Route element={<Private />}>
          <Route path="/dashboard" element={<Dashboard />} />
        </Route>
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </AuthProvider>
  </BrowserRouter>
    </div>
  )
}

export default App
