import React, { useContext } from 'react';
import { CartContext } from '../context/CartContext';
import axios from 'axios';
import { useParams } from 'react-router-dom';

const Cart = () => {
  const { cartItems, addToCart, removeFromCart, clearCart } = useContext(CartContext);
  const { id: vendorId } = useParams();
  const totalPrice = cartItems.reduce((total, item) => total + item.price * item.quantity, 0);

  const handlePlaceOrder = async () => {
    if (cartItems.length === 0) {
      alert('Your cart is empty!');
      return;
    }
    try {
      const token = localStorage.getItem('token');
      const config = { headers: { 'x-auth-token': token } };
      const body = { items: cartItems, vendorId };
      
      const res = await axios.post('http://localhost:5000/api/orders', body, config);
      
      alert(`Order placed successfully! Your Receipt ID is: ${res.data.receiptId}`);
      clearCart();
    } catch (err) {
      console.error('Failed to place order', err);
      alert('Failed to place order. Please try again.');
    }
  };

  return (
    <div className="cart-container">
      <h3>My Cart</h3>
      {cartItems.length === 0 ? (
        <p>Your cart is empty.</p>
      ) : (
        <>
          {cartItems.map(item => (
            <div key={item._id} className="cart-item">
              <span className="cart-item-name">{item.name}</span>
              <div className="cart-item-controls">
                <button onClick={() => removeFromCart(item)}>-</button>
                <span>{item.quantity}</span>
                <button onClick={() => addToCart(item)}>+</button>
              </div>
              <span>₹{item.price * item.quantity}</span>
            </div>
          ))}
          <hr />
          <div className="cart-total">
            <strong>Total:</strong>
            <strong>₹{totalPrice}</strong>
          </div>
          <button onClick={handlePlaceOrder} className="place-order-btn">
            Place Order (₹{totalPrice})
          </button>
        </>
      )}
    </div>
  );
};

export default Cart;