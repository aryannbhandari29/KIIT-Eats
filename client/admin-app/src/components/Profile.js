import React, { useState, useEffect, useMemo } from 'react'; // 1. Import useMemo
import axios from 'axios';
import { motion } from 'framer-motion';

const Profile = () => {
  const [vendor, setVendor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [locationStatus, setLocationStatus] = useState('');

  // 2. Define config with useMemo so it's stable across re-renders
  const config = useMemo(() => {
    const token = localStorage.getItem('vendor-token');
    return { headers: { 'x-auth-token': token } };
  }, []);

  useEffect(() => {
    const fetchVendorProfile = async () => {
      try {
        const res = await axios.get('http://localhost:5000/api/vendor-profile/me', config);
        setVendor(res.data);
        setLoading(false);
      } catch (err) {
        console.error('Failed to fetch profile', err);
        setLoading(false);
      }
    };
    fetchVendorProfile();
  }, [config]); // 3. Add config to the dependency array

  const handleStatusToggle = async () => {
    try {
      const newStatus = !vendor.isOpen;
      const res = await axios.put('http://localhost:5000/api/vendor-profile', { isOpen: newStatus }, config);
      setVendor(res.data);
      alert(`Your food court is now marked as ${newStatus ? 'Open' : 'Closed'}.`);
    } catch (err) {
      console.error('Failed to update status', err);
      alert('Error updating status.');
    }
  };

  const handleSetLocation = () => {
    if (!navigator.geolocation) {
      setLocationStatus('Geolocation is not supported by your browser.');
      return;
    }

    setLocationStatus('Getting location...');
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { longitude, latitude } = position.coords;
        const locationData = {
          location: {
            type: 'Point',
            coordinates: [longitude, latitude],
          },
        };

        try {
          const res = await axios.put('http://localhost:5000/api/vendor-profile', locationData, config);
          setVendor(res.data);
          setLocationStatus('Location saved successfully!');
        } catch (err) {
          console.error('Failed to save location', err);
          setLocationStatus('Error saving location.');
        }
      },
      () => {
        setLocationStatus('Unable to retrieve location. Please grant permission.');
      }
    );
  };

  if (loading) return <p>Loading your profile...</p>;
  if (!vendor) return <p>Could not load profile.</p>;

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <h2 className="page-title">Manage Your Food Court</h2>
      <div className="profile-card">
        <h3>{vendor.name}</h3>

        <div className="profile-section">
          <h4>Store Status</h4>
          <p>Your current status is: <strong>{vendor.isOpen ? 'Open' : 'Closed'}</strong></p>
          <button onClick={handleStatusToggle} className={`status-toggle-btn ${vendor.isOpen ? 'is-open' : 'is-closed'}`}>
            Mark as {vendor.isOpen ? 'Closed' : 'Open'}
          </button>
        </div>

        <div className="profile-section">
          <h4>Store Location</h4>
          {vendor.location && vendor.location.coordinates ? (
            <p>Your location is set to: <br/> Longitude: {vendor.location.coordinates[0]}, Latitude: {vendor.location.coordinates[1]}</p>
          ) : (
            <p>Your food court location is not set.</p>
          )}
          <button onClick={handleSetLocation} className="action-btn-location">
            Update My Location
          </button>
          {locationStatus && <p className="location-status-text">{locationStatus}</p>}
        </div>
      </div>
    </motion.div>
  );
};

export default Profile;