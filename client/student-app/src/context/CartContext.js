import React, { createContext, useState, useEffect } from 'react';
import { toast } from 'react-toastify';

export const CartContext = createContext();

export const CartProvider = ({ children }) => {
  // Initialize state from localStorage to persist cart across page reloads
  const [cartItems, setCartItems] = useState(JSON.parse(localStorage.getItem('cartItems')) || []);
  const [vendorInfo, setVendorInfo] = useState(JSON.parse(localStorage.getItem('vendorInfo')) || null);

  // Effect to save cart to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem('cartItems', JSON.stringify(cartItems));
    localStorage.setItem('vendorInfo', JSON.stringify(vendorInfo));
  }, [cartItems, vendorInfo]);

  const addToCart = (item, itemVendorInfo) => {
    // Check if the new item is from a different vendor
    if (vendorInfo && vendorInfo._id !== itemVendorInfo._id) {
      const confirmClear = window.confirm(
        `Your cart has items from ${vendorInfo.name}. Do you want to clear your cart and add this item from ${itemVendorInfo.name}?`
      );

      if (confirmClear) {
        // Clear the cart and start a new one with the new item
        setCartItems([{ ...item, quantity: 1 }]);
        setVendorInfo(itemVendorInfo);
        toast.success(`${item.name} added to your new cart!`);
      }
      // If they cancel, do nothing
      return;
    }

    // If the cart is empty, set the vendor info
    if (!vendorInfo) {
      setVendorInfo(itemVendorInfo);
    }

    // Standard logic to add or update item quantity
    setCartItems((prevItems) => {
      const existingItem = prevItems.find((cartItem) => cartItem._id === item._id);
      if (existingItem) {
        return prevItems.map((cartItem) =>
          cartItem._id === item._id
            ? { ...cartItem, quantity: cartItem.quantity + 1 }
            : cartItem
        );
      } else {
        return [...prevItems, { ...item, quantity: 1 }];
      }
    });
    toast.success(`${item.name} added to cart!`);
  };

  const removeFromCart = (item) => {
    setCartItems((prevItems) => {
      const existingItem = prevItems.find((cartItem) => cartItem._id === item._id);
      if (existingItem.quantity === 1) {
        const newCart = prevItems.filter((cartItem) => cartItem._id !== item._id);
        // If the cart becomes empty, clear the vendor info as well
        if (newCart.length === 0) {
          setVendorInfo(null);
        }
        return newCart;
      } else {
        return prevItems.map((cartItem) =>
          cartItem._id === item._id
            ? { ...cartItem, quantity: cartItem.quantity - 1 }
            : cartItem
        );
      }
    });
  };

  const clearCart = () => {
    setCartItems([]);
    setVendorInfo(null);
  };

  return (
    <CartContext.Provider value={{ cartItems, vendorInfo, addToCart, removeFromCart, clearCart }}>
      {children}
    </CartContext.Provider>
  );
};