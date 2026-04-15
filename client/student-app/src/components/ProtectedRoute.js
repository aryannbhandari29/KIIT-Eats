// src/components/ProtectedRoute.js
import React from 'react';
import { Navigate } from 'react-router-dom';

const ProtectedRoute = ({ children }) => {
  // Check for the token in localStorage
  const token = localStorage.getItem('token');

  // If the token exists, allow access to the page
  if (token) {
    return children;
  }

  // If no token, redirect to the login page
  return <Navigate to="/login" />;
};

export default ProtectedRoute;