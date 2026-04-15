import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';

const OrderHistoryAdmin = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const token = localStorage.getItem('vendor-token');
        const config = { headers: { 'x-auth-token': token } };
        const res = await axios.get('http://localhost:5000/api/orders/vendor/history', config);
        setOrders(res.data);
        setLoading(false);
      } catch (err) {
        console.error('Failed to fetch order history', err);
        setLoading(false);
      }
    };
    fetchHistory();
  }, []);

  if (loading) return <p>Loading order history...</p>;

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <h2 className="page-title">Completed Orders</h2>
      <div className="order-list-admin">
        {orders.length === 0 ? (
          <p>You have no completed orders.</p>
        ) : (
          orders.map(order => (
            <div key={order._id} className="order-card-admin completed-card">
              <h3>Order #{order.receiptId}</h3>
              <p><strong>Customer:</strong> {order.user?.name || 'N/A'}</p>
              <p><strong>Status:</strong> <span className="status-badge status-completed">{order.orderStatus}</span></p>
              <p><strong>Completed:</strong> {new Date(order.updatedAt).toLocaleString()}</p>
            </div>
          ))
        )}
      </div>
    </motion.div>
  );
};

export default OrderHistoryAdmin;
