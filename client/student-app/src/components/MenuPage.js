import React, { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { CartContext } from '../context/CartContext';
import { motion } from 'framer-motion';

const MenuPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [vendor, setVendor] = useState(null);
  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const { addToCart } = useContext(CartContext);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.07 } }
  };

  const itemVariants = {
    hidden: { x: -20, opacity: 0 },
    visible: { x: 0, opacity: 1 }
  };
  
  useEffect(() => {
    const fetchMenu = async () => {
      try {
        const token = localStorage.getItem('token');
        if (!token) { navigate('/login'); return; }
        const config = { headers: { 'x-auth-token': token } };
        const res = await axios.get(`http://localhost:5000/api/vendors/${id}`, config);
        setVendor(res.data.vendor);
        setMenuItems(res.data.menuItems);
        setLoading(false);
      } catch (err) {
        console.error('Failed to fetch menu', err);
        setLoading(false);
      }
    };
    fetchMenu();
  }, [id, navigate]);

  if (loading) return <p>Loading menu...</p>;
  if (!vendor) return <p>Food court not found.</p>;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <h2 className="page-title">{vendor?.name}</h2>
      <motion.div
        className="menu-list"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        {menuItems.map((item) => (
          <motion.div key={item._id} variants={itemVariants} className="menu-item-card">
            <div className="menu-item-info">
              <h4>{item.name}</h4>
              <p>₹{item.price}</p>
            </div>
            {/* --- THIS IS THE FIX --- */}
            <motion.button
              whileHover={{ scale: item.isAvailable ? 1.05 : 1 }}
              whileTap={{ scale: item.isAvailable ? 0.95 : 1 }}
              onClick={() => item.isAvailable && addToCart(item, { _id: vendor._id, name: vendor.name })}
              className={`add-to-cart-btn ${!item.isAvailable ? 'disabled' : ''}`}
              disabled={!item.isAvailable}
            >
              {item.isAvailable ? 'Add' : 'Unavailable'}
            </motion.button>
          </motion.div>
        ))}
      </motion.div>
    </motion.div>
  );
};

export default MenuPage;