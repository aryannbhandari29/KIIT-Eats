import React, { useState } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

const NearestFoodCourt = () => {
  const [nearest, setNearest] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const findNearest = () => {
    setLoading(true);
    setError('');
    setNearest(null);

    if (!navigator.geolocation) {
      setError('Geolocation is not supported by your browser.');
      setLoading(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { longitude, latitude } = position.coords;
        try {
          const token = localStorage.getItem('token');
          const config = { headers: { 'x-auth-token': token } };
          const res = await axios.post(
            'http://localhost:5000/api/vendors/nearest',
            { longitude, latitude },
            config
          );
          setNearest(res.data);
        } catch (err) {
          setError(err.response?.data?.msg || 'Could not find a food court nearby.');
        } finally {
          setLoading(false);
        }
      },
      () => {
        setError('Unable to retrieve your location. Please enable location permissions.');
        setLoading(false);
      }
    );
  };

  return (
    <motion.div
      className="container"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <h2 className="page-title">Find Nearest Food Court</h2>
      <motion.button
        onClick={findNearest}
        disabled={loading}
        className="find-location-btn"
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
      >
        {loading ? 'Locating...' : 'Use My Current Location'}
      </motion.button>

      {error && <p className="error-message">{error}</p>}

      {nearest && (
        <motion.div
          className="result-container"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          style={{ marginTop: '2rem' }}
        >
          <h3>We found one!</h3>
          <Link to={`/vendor/${nearest._id}`} className="vendor-link">
            <div className="vendor-card">
              <h3>{nearest.name}</h3>
              <p>Status: <span className={nearest.isOpen ? 'status status-open' : 'status status-closed'}>{nearest.isOpen ? 'Open' : 'Closed'}</span></p>
            </div>
          </Link>
        </motion.div>
      )}
    </motion.div>
  );
};

export default NearestFoodCourt;