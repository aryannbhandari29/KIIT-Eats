import React, { useContext, useState } from 'react';
import { Link } from 'react-router-dom';
import { CartContext } from '../context/CartContext';
import { ThemeContext } from '../context/ThemeContext';
import { FaShoppingCart, FaSun, FaMoon, FaUserCircle } from 'react-icons/fa';

const Header = () => {
  const { cartItems } = useContext(CartContext);
  const { theme, toggleTheme } = useContext(ThemeContext);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const cartItemCount = cartItems.reduce((count, item) => count + item.quantity, 0);

  const handleLogout = () => {
    localStorage.removeItem('token');
    window.location.href = '/login'; // Full page reload to clear state
  };

  return (
    <header className="app-header">
      <Link to="/" className="logo"><h1>KIIT Eats</h1></Link>
      <nav className="main-nav">
        <button onClick={toggleTheme} className="icon-btn theme-toggle">
          {theme === 'light' ? <FaMoon /> : <FaSun />}
        </button>
        <Link to="/cart" className="icon-btn cart-link">
          <FaShoppingCart />
          {cartItemCount > 0 && <span className="cart-badge">{cartItemCount}</span>}
        </Link>
        <div className="dropdown" onMouseLeave={() => setDropdownOpen(false)}>
          <button onMouseEnter={() => setDropdownOpen(true)} className="icon-btn profile-btn">
            <FaUserCircle />
          </button>
          {dropdownOpen && (
            <div className="dropdown-menu">
              <Link to="/orders" className="dropdown-item">My Orders</Link>
              {/* This is the new link */}
              <Link to="/nearest" className="dropdown-item">Find Nearest</Link>
              <a href="https://kiit.ac.in/contact/" target="_blank" rel="noopener noreferrer" className="dropdown-item">Contact</a>
              <button onClick={handleLogout} className="dropdown-item logout-btn-dropdown">
                Logout
              </button>
            </div>
          )}
        </div>
      </nav>
    </header>
  );
};

export default Header;
