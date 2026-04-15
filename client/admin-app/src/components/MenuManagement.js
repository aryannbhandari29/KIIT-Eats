import React, { useState, useEffect, useMemo } from 'react';
import axios from 'axios';

const MenuManagement = () => {
  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({ name: '', price: '', isAvailable: true });
  const [editingItem, setEditingItem] = useState(null);

  const config = useMemo(() => {
    const token = localStorage.getItem('vendor-token');
    return { headers: { 'x-auth-token': token } };
  }, []);

  useEffect(() => {
    const fetchMenuItems = async () => {
      try {
        // Use the new, reliable route to fetch the vendor's own menu
        const res = await axios.get('http://localhost:5000/api/menu/my-menu', config);
        setMenuItems(res.data);
        setLoading(false);
      } catch (err) {
        console.error('Failed to fetch menu items', err);
        setLoading(false);
      }
    };
    fetchMenuItems();
  }, [config]);

  const onChange = (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setFormData({ ...formData, [e.target.name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingItem) {
        const res = await axios.put(`http://localhost:5000/api/menu/${editingItem._id}`, formData, config);
        setMenuItems(menuItems.map(item => item._id === editingItem._id ? res.data : item));
        setEditingItem(null);
      } else {
        const res = await axios.post('http://localhost:5000/api/menu', formData, config);
        setMenuItems([...menuItems, res.data]);
      }
      setFormData({ name: '', price: '', isAvailable: true });
    } catch (err) {
      console.error('Failed to save menu item', err);
      alert('Error saving item. Please try again.');
    }
  };

  const handleEdit = (item) => {
    setEditingItem(item);
    setFormData({ name: item.name, price: item.price, isAvailable: item.isAvailable });
  };

  const handleDelete = async (itemId) => {
    if (window.confirm('Are you sure you want to delete this item?')) {
      try {
        await axios.delete(`http://localhost:5000/api/menu/${itemId}`, config);
        setMenuItems(menuItems.filter(item => item._id !== itemId));
      } catch (err) {
        console.error('Failed to delete item', err);
        alert('Error deleting item.');
      }
    }
  };

  if (loading) return <p>Loading menu...</p>;

  return (
    <div className="menu-management-container">
      <div className="form-container">
        <h3>{editingItem ? 'Edit Menu Item' : 'Add New Item'}</h3>
        <form onSubmit={handleSubmit}>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={onChange}
            placeholder="Item Name"
            required
          />
          <input
            type="number"
            name="price"
            value={formData.price}
            onChange={onChange}
            placeholder="Price"
            required
          />
          <label>
            <input
              type="checkbox"
              name="isAvailable"
              checked={formData.isAvailable}
              onChange={onChange}
            />
            Available
          </label>
          <button type="submit">{editingItem ? 'Update Item' : 'Add Item'}</button>
          {editingItem && <button type="button" onClick={() => { setEditingItem(null); setFormData({ name: '', price: '', isAvailable: true }); }}>Cancel Edit</button>}
        </form>
      </div>

      <div className="menu-list-container">
        <h3>Your Current Menu</h3>
        {menuItems.map(item => (
          <div key={item._id} className="menu-item-admin">
            <span>{item.name} - ₹{item.price} ({item.isAvailable ? 'Available' : 'Unavailable'})</span>
            <div>
              <button onClick={() => handleEdit(item)}>Edit</button>
              <button onClick={() => handleDelete(item._id)} className="delete-btn">Delete</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default MenuManagement;