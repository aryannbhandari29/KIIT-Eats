import React, { useContext } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Link, useLocation } from 'react-router-dom';
import { ThemeProvider, ThemeContext } from './context/ThemeContext';
import { AnimatePresence } from 'framer-motion';
import { FaSun, FaMoon, FaClipboardList, FaTasks, FaUserCog, FaStore } from 'react-icons/fa';

import Login from './components/Login';
import Dashboard from './components/Dashboard';
import MenuManagement from './components/MenuManagement';
import Profile from './components/Profile';
import OrderHistoryAdmin from './components/OrderHistoryAdmin'; // Import new component
import './App.css';

const ProtectedRoute = ({ children }) => {
  const token = localStorage.getItem('vendor-token');
  return token ? children : <Navigate to="/login" />;
};

const Header = () => {
    const { theme, toggleTheme } = useContext(ThemeContext);
    const handleLogout = () => {
        localStorage.removeItem('vendor-token');
        window.location.href = '/login';
    };

    return (
        <header className="admin-header">
            <div className="nav-logo">
                <FaStore />
                KIIT EATS VENDOR
            </div>
            <nav className="admin-nav">
                <Link to="/"><FaTasks /> Live Orders</Link>
                <Link to="/history"><FaClipboardList /> Order History</Link>
                <Link to="/menu">Manage Menu</Link>
                <Link to="/profile"><FaUserCog /> My Profile</Link>
            </nav>
            <div className="nav-actions">
                <button onClick={toggleTheme} className="icon-btn">
                    {theme === 'light' ? <FaMoon /> : <FaSun />}
                </button>
                <button onClick={handleLogout} className="logout-btn">Logout</button>
            </div>
        </header>
    );
}

const AnimatedRoutes = () => {
    const location = useLocation();
    return (
        <AnimatePresence mode="wait">
            <Routes location={location} key={location.pathname}>
                <Route path="/login" element={<Login />} />
                <Route path="/" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
                <Route path="/history" element={<ProtectedRoute><OrderHistoryAdmin /></ProtectedRoute>} />
                <Route path="/menu" element={<ProtectedRoute><MenuManagement /></ProtectedRoute>} />
                <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
            </Routes>
        </AnimatePresence>
    );
};

function App() {
  return (
    <ThemeProvider>
        <Router>
            <AppContent />
        </Router>
    </ThemeProvider>
  );
}

const AppContent = () => {
    const location = useLocation();
    const showHeader = location.pathname !== '/login';

    return (
        <div className="App">
            {showHeader && <Header />}
            <main className="admin-container">
                <AnimatedRoutes />
            </main>
        </div>
    )
}

export default App;