import React, { useContext } from 'react';
import { Link } from 'react-router-dom';
import { CartContext } from '../context/CartContext';
import axios from 'axios';
import { motion } from 'framer-motion';

const CartPage = () => {
  // 1. Get vendorInfo from the context
  const { cartItems, vendorInfo, addToCart, removeFromCart, clearCart } = useContext(CartContext);
  const totalPrice = cartItems.reduce((total, item) => total + item.price * item.quantity, 0);

  const handlePlaceOrder = async () => {
    if (cartItems.length === 0) {
      alert('Your cart is empty!');
      return;
    }
    try {
      const token = localStorage.getItem('token');
      const config = { headers: { 'x-auth-token': token } };
      const vendorId = cartItems[0].vendor;
      const body = { items: cartItems, vendorId: vendorId };
      
      const res = await axios.post('http://localhost:5000/api/orders', body, config);
      
      alert(`Order placed successfully! Your Receipt ID is: ${res.data.receiptId}`);
      clearCart();
    } catch (err) {
      console.error('Failed to place order', err);
      alert('Failed to place order. Please try again.');
    }
  };

  return (
    <motion.div
      className="cart-page-container"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <h2 className="page-title">My Cart</h2>
      {cartItems.length === 0 ? (
        <div className="cart-empty">
          <p>Your cart is empty.</p>
          <Link to="/" className="nav-link">Continue Browsing</Link>
        </div>
      ) : (
        <div className="cart-contents">
          {cartItems.map(item => (
            <div key={item._id} className="cart-item">
              <div className="cart-item-details">
                <span className="cart-item-name">{item.name}</span>
                <span className="cart-item-price">₹{item.price}</span>
              </div>
              <div className="cart-item-actions">
                <div className="cart-item-controls">
                  <button onClick={() => removeFromCart(item)}>-</button>
                  <span>{item.quantity}</span>
                  {/* 2. Pass vendorInfo to the addToCart function */}
                  <button onClick={() => addToCart(item, vendorInfo)}>+</button>
                </div>
                <span className="cart-item-total">₹{item.price * item.quantity}</span>
              </div>
            </div>
          ))}
          <div className="cart-summary">
            <div className="cart-total">
              <strong>Total:</strong>
              <strong>₹{totalPrice}</strong>
            </div>
            <button onClick={handlePlaceOrder} className="place-order-btn">
              Place Order (₹{totalPrice})
            </button>
          </div>
        </div>
      )}
    </motion.div>
  );
};

export default CartPage;