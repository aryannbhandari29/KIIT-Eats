// src/components/Login.js
import React from 'react';
import { GoogleLogin } from '@react-oauth/google';
import axios from 'axios';
import { useNavigate } from 'react-router-dom'; // Import useNavigate

const Login = () => {
  const navigate = useNavigate(); // Initialize useNavigate

  const handleLoginSuccess = async (credentialResponse) => {
    const token = credentialResponse.credential;
    try {
      const res = await axios.post('http://localhost:5000/api/auth/google-signin', {
        token: token,
      });

      // Store the token in localStorage
      localStorage.setItem('token', res.data.token);

      // Redirect to the homepage
      navigate('/');

    } catch (error) {
      console.error('Login Failed:', error);
      alert('Login failed! Please use a valid @kiit.ac.in email.');
    }
  };

  const handleLoginError = () => {
    console.log('Login Failed');
    alert('Google login failed. Please try again.');
  };

  return (
    <div>
      <h2>Welcome!</h2>
      <p>Please sign in to continue</p>
      <GoogleLogin onSuccess={handleLoginSuccess} onError={handleLoginError} />
    </div>
  );
};

export default Login;