import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Toast from './components/Toast';

// Pages
import LandingPage from './pages/LandingPage';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import Dashboard from './pages/Dashboard';
import DonateMedicine from './pages/DonateMedicine';
import BuyMedicine from './pages/BuyMedicine';
import RequestMedicine from './pages/RequestMedicine';
import Profile from './pages/Profile';
import AdminDashboard from './pages/AdminDashboard';
import NotFound from './pages/NotFound';

function App() {
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'light');
  const [user, setUser] = useState(null);
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    // Sync initial theme
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  useEffect(() => {
    // Check if user is authenticated on boot
    const storedUser = localStorage.getItem('user');
    const token = localStorage.getItem('token');
    if (storedUser && token) {
      setUser(JSON.parse(storedUser));
    }
  }, []);

  const toggleTheme = () => {
    setTheme(prev => (prev === 'light' ? 'dark' : 'light'));
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    showToast('Logged out successfully.', 'info');
  };

  const showToast = (message, type = 'info') => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message, type }]);
  };

  const removeToast = (id) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  // Protected Route Wrapper
  const ProtectedRoute = ({ children }) => {
    if (!localStorage.getItem('token')) {
      showToast('Access Denied: Please log in to continue.', 'warning');
      return <Navigate to="/login" replace />;
    }
    return children;
  };

  // Admin Route Wrapper
  const AdminRoute = ({ children }) => {
    const storedUser = localStorage.getItem('user');
    const u = storedUser ? JSON.parse(storedUser) : null;
    
    if (!localStorage.getItem('token') || !u || u.role !== 'ADMIN') {
      showToast('Access Denied: Administrative access required.', 'error');
      return <Navigate to="/login" replace />;
    }
    return children;
  };

  return (
    <Router>
      <div className="app-container">
        <Navbar theme={theme} toggleTheme={toggleTheme} user={user} logout={logout} />
        
        <main className="main-content">
          <Routes>
            <Route path="/" element={<LandingPage />} />
            
            {/* Auth Routes */}
            <Route path="/login" element={user ? <Navigate to="/dashboard" replace /> : <Login setUser={setUser} showToast={showToast} />} />
            <Route path="/register" element={user ? <Navigate to="/dashboard" replace /> : <Register showToast={showToast} />} />
            <Route path="/forgot-password" element={user ? <Navigate to="/dashboard" replace /> : <ForgotPassword showToast={showToast} />} />
            
            {/* Marketplace and Public Requests */}
            <Route path="/buy" element={<BuyMedicine user={user} showToast={showToast} />} />
            <Route path="/request" element={<RequestMedicine user={user} showToast={showToast} />} />

            {/* Protected Routes */}
            <Route path="/donate" element={<ProtectedRoute><DonateMedicine showToast={showToast} /></ProtectedRoute>} />
            <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
            <Route path="/profile" element={<ProtectedRoute><Profile showToast={showToast} /></ProtectedRoute>} />

            {/* Admin Routes */}
            <Route path="/admin" element={<AdminRoute><AdminDashboard showToast={showToast} /></AdminRoute>} />

            {/* 404 Route */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>

        <Footer />
        
        {/* Global Toasts */}
        <Toast toasts={toasts} removeToast={removeToast} />
      </div>
    </Router>
  );
}

export default App;
