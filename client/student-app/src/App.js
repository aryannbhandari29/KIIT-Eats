import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { CartProvider } from './context/CartContext';
import { ThemeProvider } from './context/ThemeContext';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { AnimatePresence } from 'framer-motion';
import io from 'socket.io-client';
import { jwtDecode } from 'jwt-decode';

import Header from './components/Header';
import Login from './components/Login';
import Home from './components/Home';
import ProtectedRoute from './components/ProtectedRoute';
import MenuPage from './components/MenuPage';
import OrderHistory from './components/OrderHistory';
import CartPage from './components/CartPage';
import NearestFoodCourt from './components/NearestFoodCourt';
import './App.css';

// This component handles the animated page transitions
const AnimatedRoutes = () => {
  const location = useLocation();
  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/login" element={<Login />} />
        <Route path="/" element={<ProtectedRoute><Home /></ProtectedRoute>} />
        <Route path="/vendor/:id" element={<ProtectedRoute><MenuPage /></ProtectedRoute>} />
        <Route path="/orders" element={<ProtectedRoute><OrderHistory /></ProtectedRoute>} />
        <Route path="/cart" element={<ProtectedRoute><CartPage /></ProtectedRoute>} />
        <Route path="/nearest" element={<ProtectedRoute><NearestFoodCourt /></ProtectedRoute>} />
      </Routes>
    </AnimatePresence>
  );
};

// This component manages the overall layout and socket connection
const AppContent = () => {
  const location = useLocation();
  const showHeader = location.pathname !== '/login';

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      const socket = io('http://localhost:5000');
      try {
        const decodedToken = jwtDecode(token);
        const userId = decodedToken.user.id;
        
        // Identify this user to the server
        socket.emit('addUser', userId);

        // Listen for status updates
        socket.on('orderStatusUpdate', (order) => {
          toast.info(`Your order #${order.receiptId} is now ${order.orderStatus}!`);
        });

        // Clean up the connection when the component unmounts
        return () => {
          socket.disconnect();
        };
      } catch (error) {
        console.error("Invalid token:", error);
      }
    }
  }, [location]); // Re-run on location change to ensure connection

  return (
    <>
      {showHeader && <Header />}
      <main className="container">
        <AnimatedRoutes />
      </main>
      <ToastContainer position="bottom-right" autoClose={5000} theme="colored" />
    </>
  );
};

// This is the main App component that ties everything together
function App() {
  return (
    <ThemeProvider>
      <CartProvider>
        <Router>
          <AppContent />
        </Router>
      </CartProvider>
    </ThemeProvider>
  );
}

export default App;
