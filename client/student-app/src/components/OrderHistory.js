import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { subscribeUserToPush } from '../utils/notificationHelper';
import Rating from './Rating'; // Import the new Rating component

const OrderHistory = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const token = localStorage.getItem('token');
        const config = { headers: { 'x-auth-token': token } };
        const res = await axios.get('http://localhost:5000/api/orders/myorders', config);
        setOrders(res.data);
        setLoading(false);
      } catch (err) {
        console.error('Failed to fetch orders', err);
        setLoading(false);
      }
    };
    fetchOrders();
  }, []);

  const handleReviewSubmitted = (updatedOrder) => {
    // Update the specific order in the list to show its new rating
    setOrders(orders.map(o => o._id === updatedOrder._id ? updatedOrder : o));
  };

  if (loading) return <p>Loading your orders...</p>;

  return (
    <motion.div
      className="order-history-container"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <div className="history-header">
        <h2 className="page-title">My Orders</h2>
        <button onClick={subscribeUserToPush} className="enable-notifications-btn">
          Enable Notifications
        </button>
      </div>

      <div className="order-list">
        {orders.length === 0 ? (
          <div className="empty-state">
            <p>You haven't placed any orders yet.</p>
            <Link to="/" className="nav-link">Start Your First Order</Link>
          </div>
        ) : (
          orders.map((order, index) => (
            <motion.div
              key={order._id}
              className="order-card"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              {/* ... existing order card header and items list ... */}
              
              <div className="order-review-section">
                {order.orderStatus === 'Completed' && !order.rating && (
                  <Rating order={order} onReviewSubmitted={handleReviewSubmitted} />
                )}
                {order.rating && (
                  <div className="submitted-rating">
                    You rated: {order.rating} ★
                  </div>
                )}
              </div>
            </motion.div>
          ))
        )}
      </div>
    </motion.div>
  );
};

export default OrderHistory;