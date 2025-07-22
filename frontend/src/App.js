import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Container } from '@mui/material';
import { AuthProvider } from './contexts/AuthContext';
import Navigation from './components/Navigation';
import Login from './components/auth/Login';
import Register from './components/auth/Register';
import Dashboard from './components/Dashboard';
import Profile from './components/Profile';
import BasvurularList from './components/basvurular/BasvurularList';
import YeniBasvuru from './components/basvurular/YeniBasvuru';
import BasvuruTakip from './components/basvurular/BasvuruTakip';
import ProtectedRoute from './components/ProtectedRoute';

function App() {
  return (
    <AuthProvider>
      <div className="App">
        <Navigation />
        <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
          <Routes>
            {/* Public routes */}
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            
            {/* Protected routes */}
            <Route 
              path="/dashboard" 
              element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/profile" 
              element={
                <ProtectedRoute>
                  <Profile />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/basvurular" 
              element={
                <ProtectedRoute>
                  <BasvurularList />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/basvuru/yeni" 
              element={
                <ProtectedRoute>
                  <YeniBasvuru />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/basvuru/takip" 
              element={
                <ProtectedRoute>
                  <BasvuruTakip />
                </ProtectedRoute>
              } 
            />
            
            {/* Default redirect */}
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </Container>
      </div>
    </AuthProvider>
  );
}

export default App; 