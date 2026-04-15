import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { motion } from 'framer-motion';

const Home = () => {
  const navigate = useNavigate();
  const [vendors, setVendors] = useState([]);

  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: { y: 0, opacity: 1 }
  };

  useEffect(() => {
    const fetchVendors = async () => {
      try {
        const token = localStorage.getItem('token');
        if (!token) {
          navigate('/login');
          return;
        }
        const config = { headers: { 'x-auth-token': token } };
        const res = await axios.get('http://localhost:5000/api/vendors', config);
        setVendors(res.data);
      } catch (err) {
        console.error('Failed to fetch vendors', err);
        localStorage.removeItem('token');
        navigate('/login');
      }
    };
    fetchVendors();
  }, [navigate]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <h2 className="page-title">Find Your Next Meal</h2>
      <motion.div
        className="vendor-list"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        {vendors.map((vendor) => {
          // --- THIS IS THE FIX ---
          // First, we define the card's content
          const cardContent = (
            <div className={`vendor-card ${!vendor.isOpen ? 'closed' : ''}`}>
              <h3>{vendor.name}</h3>
              <p>
                Status:{" "}
                <span className={vendor.isOpen ? 'status status-open' : 'status status-closed'}>
                  {vendor.isOpen ? 'Open' : 'Closed'}
                </span>
              </p>
            </div>
          );

          // Then, we conditionally wrap it in a Link or a non-clickable div
          return (
            <motion.div key={vendor._id} variants={itemVariants}>
              {vendor.isOpen ? (
                <Link to={`/vendor/${vendor._id}`} className="vendor-link">
                  {cardContent}
                </Link>
              ) : (
                <div className="vendor-link">
                  {cardContent}
                </div>
              )}
            </motion.div>
          );
          // --------------------
        })}
      </motion.div>
    </motion.div>
  );
};

export default Home;