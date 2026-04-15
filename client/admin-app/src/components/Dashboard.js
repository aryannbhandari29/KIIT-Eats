import React, { useState, useEffect } from 'react';
import axios from 'axios';
import io from 'socket.io-client';

// Connect to the backend server
const socket = io('http://localhost:5000');

const Dashboard = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  // Function to fetch initial orders
  const fetchOrders = async () => {
    try {
      const token = localStorage.getItem('vendor-token');
      const config = { headers: { 'x-auth-token': token } };
      const res = await axios.get('http://localhost:5000/api/orders/vendor', config);
      setOrders(res.data);
      setLoading(false);
    } catch (err) {
      console.error('Failed to fetch orders', err);
      setLoading(false);
    }
  };

  useEffect(() => {
    // Fetch orders when the component first loads
    fetchOrders();

    // Set up the socket listener for new orders
    socket.on('newOrder', (newOrder) => {
      // Add the new order to the top of the list in real-time
      setOrders((prevOrders) => [newOrder, ...prevOrders]);
    });

    // Clean up the listener when the component unmounts to prevent memory leaks
    return () => {
      socket.off('newOrder');
    };
  }, []);

  const handleUpdateStatus = async (orderId, newStatus) => {
    try {
      const token = localStorage.getItem('vendor-token');
      const config = { headers: { 'x-auth-token': token } };
      const body = { status: newStatus };
      
      const res = await axios.put(`http://localhost:5000/api/orders/${orderId}/status`, body, config);

      // Update the order in the local state for an instant UI change
      setOrders(orders.map(order => 
        order._id === orderId ? { ...order, orderStatus: res.data.orderStatus } : order
      ));
    } catch (err) {
      console.error('Failed to update status', err);
      alert('Failed to update order status.');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('vendor-token');
    window.location.href = '/login';
  };

  if (loading) return <p>Loading live orders...</p>;

  return (
    <div className="dashboard-container">
      <header className="dashboard-header">
        <h2>Live Orders</h2>
        <button onClick={handleLogout} className="logout-btn">Logout</button>
      </header>
      <div className="order-list-admin">
        {orders.length === 0 ? (
          <p>You have no new orders.</p>
        ) : (
          orders.map(order => (
            <div key={order._id} className="order-card-admin">
              <h3>Order #{order.receiptId}</h3>
              <p><strong>Customer:</strong> {order.user?.name || 'N/A'}</p>
              <ul>
                {order.items.map(item => (
                  <li key={item._id}>
                    {item.menuItem?.name || 'Item'} (x{item.quantity})
                  </li>
                ))}
              </ul>
              <p><strong>Status:</strong> <span className={`status-badge status-${order.orderStatus.toLowerCase().replace(' ', '-')}`}>{order.orderStatus}</span></p>
              <div className="order-actions">
                {order.orderStatus === 'Received' && (
                  <button onClick={() => handleUpdateStatus(order._id, 'Preparing')} className="action-btn preparing">
                    Mark as Preparing
                  </button>
                )}
                {order.orderStatus === 'Preparing' && (
                  <button onClick={() => handleUpdateStatus(order._id, 'Ready for Pickup')} className="action-btn ready">
                    Mark as Ready
                  </button>
                )}
                 {order.orderStatus === 'Ready for Pickup' && (
                  <button onClick={() => handleUpdateStatus(order._id, 'Completed')} className="action-btn completed">
                    Mark as Completed
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default Dashboard;
