import React from 'react';
import './rating.css';

const StarRating = ({ rating = 0, size = 20 }) => {
  const stars = [1, 2, 3, 4, 5];
  
  return (
    <div className="star-rating2" style={{ fontSize: `${size}px` }}>
      {stars.map((star) => (
        <span
          key={star}
          className={`star2 ${star <= rating ? 'filled' : 'empty'}`}
        >
          ★
        </span>
      ))}
    </div>
  );
};

// Demo component to show different sizes and ratings
const RatingStars = ({rating, size}) => {
  return (
    <div>
     
        <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
          <StarRating rating={rating} size={size} />
        </div>
      
    </div>
  );
};

export default RatingStars;