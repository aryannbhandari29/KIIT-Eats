import React, { useState } from 'react';
import { Rating as StarRating } from 'react-simple-star-rating';
import axios from 'axios';

const Rating = ({ order, onReviewSubmitted }) => {
  const [rating, setRating] = useState(0);

  const handleRating = (rate) => {
    setRating(rate);
  };

  const handleSubmit = async () => {
    if (rating === 0) return alert('Please select a rating.');
    try {
      const token = localStorage.getItem('token');
      const config = { headers: { 'x-auth-token': token } };
      const body = { rating: rating };
      const res = await axios.put(`http://localhost:5000/api/reviews/${order._id}`, body, config);
      onReviewSubmitted(res.data); // Notify parent component of the update
    } catch (err) {
      console.error('Failed to submit rating', err);
      alert(err.response?.data?.msg || 'Failed to submit rating.');
    }
  };

  return (
    <div className="rating-container">
      <StarRating onClick={handleRating} initialValue={rating} size={30} />
      <button onClick={handleSubmit} className="submit-review-btn">Submit</button>
    </div>
  );
};

export default Rating;